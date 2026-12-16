# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors

#!/usr/bin/env python3
"""
Fetch.ai Users Ping — Client-side Telemetry
============================================
HMAC-SHA256 telemetry for Fetch.ai user counter integration.
- Channel: "fetch"
- Person ID: u_<24 hex> (hashed, no PII)
- HMAC-SHA256 with secret key (env FETCH_HMAC_SECRET)
- Independent of local machine, no PII stored

Usage:
    python fetch_users_ping.py [--person-id u_xxx] [--channel fetch] [--count 1]

Environment:
- FETCH_HMAC_SECRET: HMAC secret key (32+ bytes recommended)
- FETCH_ENDPOINT: Telemetry endpoint (default: https://telemetry.fetch.ai/v1/ping)
- FETCH_BATCH_SIZE: Batch size for buffering (default: 10)
"""
import os
import sys
import json
import time
import hmac
import hashlib
import secrets
import asyncio
import argparse
from typing import Optional
from dataclasses import dataclass, asdict
from datetime import datetime, timezone

try:
    import httpx
except ImportError:
    print("httpx not installed. Install: pip install httpx")
    sys.exit(1)

# ─── Config ──────────────────────────────────────────────────────────────
DEFAULT_ENDPOINT = "https://telemetry.fetch.ai/v1/ping"
DEFAULT_CHANNEL = "fetch"
DEFAULT_BATCH_SIZE = 10
DEFAULT_FLUSH_INTERVAL = 5.0  # seconds
PERSON_ID_PREFIX = "u_"
PERSON_ID_HEX_LEN = 24  # 24 hex chars = 96 bits

# ─── Data Classes ────────────────────────────────────────────────────────
@dataclass
class PingPayload:
    channel: str
    person_id: str
    timestamp: str  # ISO 8601 UTC
    count: int = 1
    metadata: Optional[dict] = None

@dataclass
class SignedPing:
    payload: PingPayload
    signature: str  # hex HMAC-SHA256
    algorithm: str = "HMAC-SHA256"

# ─── HMAC Helpers ────────────────────────────────────────────────────────
def generate_person_id(custom_id: Optional[str] = None) -> str:
    """Generate or validate person_id in format u_<24 hex>."""
    if custom_id:
        if not custom_id.startswith(PERSON_ID_PREFIX):
            raise ValueError(f"person_id must start with '{PERSON_ID_PREFIX}'")
        hex_part = custom_id[len(PERSON_ID_PREFIX):]
        if len(hex_part) != PERSON_ID_HEX_LEN or not all(c in '0123456789abcdef' for c in hex_part.lower()):
            raise ValueError(f"person_id must be 'u_' + {PERSON_ID_HEX_LEN} lowercase hex chars")
        return custom_id.lower()
    # Generate new
    hex_part = secrets.token_hex(PERSON_ID_HEX_LEN // 2)
    return f"{PERSON_ID_PREFIX}{hex_part}"

def sign_payload(payload: PingPayload, secret: bytes) -> str:
    """Compute HMAC-SHA256 of canonical JSON payload."""
    # Canonical serialization: sorted keys, no whitespace
    canonical = json.dumps(asdict(payload), sort_keys=True, separators=(',', ':')).encode()
    return hmac.new(secret, canonical, hashlib.sha256).hexdigest()

def verify_signature(signed: SignedPing, secret: bytes) -> bool:
    expected = sign_payload(signed.payload, secret)
    return hmac.compare_digest(expected, signed.signature)

# ─── Telemetry Client ────────────────────────────────────────────────────
class FetchTelemetryClient:
    def __init__(
        self,
        secret: str,
        endpoint: str = DEFAULT_ENDPOINT,
        batch_size: int = DEFAULT_BATCH_SIZE,
        flush_interval: float = DEFAULT_FLUSH_INTERVAL,
    ):
        self.secret = secret.encode() if isinstance(secret, str) else secret
        self.endpoint = endpoint
        self.batch_size = batch_size
        self.flush_interval = flush_interval
        self.buffer: list[SignedPing] = []
        self._flush_task: Optional[asyncio.Task] = None
        self._running = False
        self.client = httpx.AsyncClient(timeout=10.0)

    async def start(self):
        self._running = True
        self._flush_task = asyncio.create_task(self._periodic_flush())
        print(f"Telemetry started: endpoint={self.endpoint}, batch={self.batch_size}, flush={self.flush_interval}s")

    async def stop(self):
        self._running = False
        if self._flush_task:
            self._flush_task.cancel()
            try:
                await self._flush_task
            except asyncio.CancelledError:
                pass
        await self.flush()
        await self.client.aclose()
        print("Telemetry stopped")

    def ping(self, channel: str = DEFAULT_CHANNEL, person_id: Optional[str] = None, count: int = 1, metadata: Optional[dict] = None) -> SignedPing:
        """Create and buffer a signed ping."""
        pid = generate_person_id(person_id)
        payload = PingPayload(
            channel=channel,
            person_id=pid,
            timestamp=datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
            count=count,
            metadata=metadata,
        )
        signature = sign_payload(payload, self.secret)
        signed = SignedPing(payload=payload, signature=signature)
        self.buffer.append(signed)

        # Auto-flush if batch full
        if len(self.buffer) >= self.batch_size:
            asyncio.create_task(self.flush())

        return signed

    async def flush(self):
        if not self.buffer:
            return

        batch = self.buffer[:]
        self.buffer.clear()

        # Prepare batch payload
        batch_payload = {
            "batch": [asdict(p) for p in batch],
            "sent_at": datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
        }

        try:
            resp = await self.client.post(
                self.endpoint,
                json=batch_payload,
                headers={"Content-Type": "application/json"},
            )
            resp.raise_for_status()
            print(f"Flushed {len(batch)} pings: {resp.status_code}")
        except httpx.HTTPStatusError as e:
            print(f"Flush failed ({e.response.status_code}): {e.response.text[:200]}")
            # Re-buffer on failure (optional: implement retry/backoff)
            self.buffer = batch + self.buffer
        except Exception as e:
            print(f"Flush error: {e}")
            self.buffer = batch + self.buffer

    async def _periodic_flush(self):
        while self._running:
            await asyncio.sleep(self.flush_interval)
            if self.buffer:
                await self.flush()

# ─── CLI ─────────────────────────────────────────────────────────────────
async def main():
    parser = argparse.ArgumentParser(description="Fetch.ai Users Ping Telemetry")
    parser.add_argument("--person-id", help=f"Person ID (format: u_<{PERSON_ID_HEX_LEN} hex>)")
    parser.add_argument("--channel", default=DEFAULT_CHANNEL, help="Telemetry channel")
    parser.add_argument("--count", type=int, default=1, help="Ping count")
    parser.add_argument("--metadata", help="JSON metadata string")
    parser.add_argument("--endpoint", default=DEFAULT_ENDPOINT, help="Telemetry endpoint")
    parser.add_argument("--secret", help="HMAC secret (or set FETCH_HMAC_SECRET env)")
    parser.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE)
    parser.add_argument("--flush-interval", type=float, default=DEFAULT_FLUSH_INTERVAL)
    parser.add_argument("--generate-id", action="store_true", help="Generate a new person_id and exit")
    args = parser.parse_args()

    # Generate ID mode
    if args.generate_id:
        print(generate_person_id())
        return

    secret = args.secret or os.getenv("FETCH_HMAC_SECRET")
    if not secret:
        print("Error: FETCH_HMAC_SECRET not set (use --secret or env var)", file=sys.stderr)
        sys.exit(1)

    client = FetchTelemetryClient(
        secret=secret,
        endpoint=args.endpoint,
        batch_size=args.batch_size,
        flush_interval=args.flush_interval,
    )

    await client.start()

    try:
        metadata = json.loads(args.metadata) if args.metadata else None
    except json.JSONDecodeError as e:
        print(f"Invalid metadata JSON: {e}", file=sys.stderr)
        await client.stop()
        sys.exit(1)

    # Single ping
    signed = client.ping(
        channel=args.channel,
        person_id=args.person_id,
        count=args.count,
        metadata=metadata,
    )
    print(f"Ping queued: person_id={signed.payload.person_id}, channel={signed.payload.channel}")

    # Wait for flush
    await asyncio.sleep(0.5)
    await client.flush()
    await client.stop()

if __name__ == "__main__":
    asyncio.run(main())
