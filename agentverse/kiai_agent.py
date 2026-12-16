# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors

#!/usr/bin/env python3
"""
KiAi Boxing Coach uAgent for Agentverse
========================================
Wrapper uAgent (uAgents SDK) hosted on Agentverse, independent of local machine and Flask/Ollama.
Exposes query handler `routine` that acts as boxing coach:
- Calls ASI-1 (asi1-mini, https://api.asi1.ai/v1/chat/completions) with 15s timeout
- System prompt forces actionable short responses (< 15s) to guarantee task < 20s
- Logs agent address (agent1q...) on startup

Environment:
- ASI1_API_KEY: API key for asi1.ai
- AGENT_SEED: Seed for agent identity (optional, generates if not set)
- AGENTVERSE_KEY: Agentverse deployment key (optional)

Usage:
    python kiai_agent.py

Endpoints (Agentverse):
- GET /routine?prompt=<query> -> coaching response
"""
import os
import sys
import asyncio
import logging
import json
import time
import hmac
import hashlib
from typing import Optional
from dataclasses import dataclass

try:
    from uagents import Agent, Context, Model
    from uagents.setup import fund_agent_if_low
except ImportError:
    print("uAgents SDK not installed. Install: pip install uagents")
    sys.exit(1)

try:
    import httpx
except ImportError:
    print("httpx not installed. Install: pip install httpx")
    sys.exit(1)

# ─── Config ──────────────────────────────────────────────────────────────
ASI1_API_URL = "https://api.asi1.ai/v1/chat/completions"
ASI1_MODEL = "asi1-mini"
ASI1_TIMEOUT = 15.0  # seconds
MAX_RESPONSE_TIME = 20.0  # total task budget

SYSTEM_PROMPT = """You are KiAi, an expert boxing coach. Give concise, actionable corrections in Spanish.
Rules:
- MAX 2 sentences, < 160 chars total
- Focus on ONE specific correction (stance, guard, footwork, or punch mechanics)
- Use boxing terminology: guardia, jab, cross, gancho, uppercut, desplazamiento, guardia alta, codos pegados, mentón escondido
- No explanations, no motivational fluff, no markdown
- If input is unclear, ask for clarification in one short question
Example good: "Endereza la guardia: codos pegados al cuerpo, mentón escondido tras el hombro."
Example bad: "You should try to improve your stance by keeping your elbows closer to your body and protecting your chin better."
"""

# ─── Models ──────────────────────────────────────────────────────────────
class RoutineRequest(Model):
    prompt: str
    session_id: Optional[str] = None

class RoutineResponse(Model):
    response: str
    latency_ms: int
    model: str = ASI1_MODEL

class ErrorResponse(Model):
    error: str
    latency_ms: int

# ─── Agent Setup ─────────────────────────────────────────────────────────
AGENT_SEED = os.getenv("AGENT_SEED", "kiai-boxing-coach-agentverse-2026")
AGENT_PORT = int(os.getenv("AGENT_PORT", "8000"))
AGENT_ENDPOINT = os.getenv("AGENT_ENDPOINT", f"http://localhost:{AGENT_PORT}/submit")

agent = Agent(
    name="kiai-boxing-coach",
    seed=AGENT_SEED,
    port=AGENT_PORT,
    endpoint=[AGENT_ENDPOINT],
    mailbox=True,  # enables Agentverse mailbox
)

# ─── HTTP Client for ASI-1 ───────────────────────────────────────────────
class ASI1Client:
    def __init__(self, api_key: str, timeout: float = ASI1_TIMEOUT):
        self.api_key = api_key
        self.timeout = timeout
        self.client = httpx.AsyncClient(
            base_url=ASI1_API_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            timeout=timeout,
        )

    async def complete(self, user_prompt: str) -> tuple[str, int]:
        start = time.perf_counter()
        try:
            resp = await self.client.post(
                "",
                json={
                    "model": ASI1_MODEL,
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": user_prompt},
                    ],
                    "max_tokens": 120,
                    "temperature": 0.3,
                    "stream": False,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"].strip()
            latency = int((time.perf_counter() - start) * 1000)
            return content, latency
        except httpx.TimeoutException:
            latency = int((time.perf_counter() - start) * 1000)
            return "Tiempo agotado. Intenta de nuevo.", latency
        except httpx.HTTPStatusError as e:
            latency = int((time.perf_counter() - start) * 1000)
            return f"Error API ({e.response.status_code}): {e.response.text[:100]}", latency
        except Exception as e:
            latency = int((time.perf_counter() - start) * 1000)
            return f"Error: {str(e)[:100]}", latency

    async def close(self):
        await self.client.aclose()

# ─── Globals ─────────────────────────────────────────────────────────────
asi1_client: Optional[ASI1Client] = None

# ─── Startup ─────────────────────────────────────────────────────────────
@agent.on_event("startup")
async def on_startup(ctx: Context):
    global asi1_client
    api_key = os.getenv("ASI1_API_KEY")
    if not api_key:
        ctx.logger.error("ASI1_API_KEY not set! Agent will not function.")
    else:
        asi1_client = ASI1Client(api_key)
        ctx.logger.info(f"ASI-1 client initialized (model: {ASI1_MODEL}, timeout: {ASI1_TIMEOUT}s)")

    # Log agent address for Agentverse registration
    ctx.logger.info(f"Agent address: {agent.address}")
    ctx.logger.info(f"Agent name: {agent.name}")
    ctx.logger.info(f"Agentverse mailbox enabled: {agent.mailbox}")

# ─── Shutdown ────────────────────────────────────────────────────────────
@agent.on_event("shutdown")
async def on_shutdown(ctx: Context):
    global asi1_client
    if asi1_client:
        await asi1_client.close()
        ctx.logger.info("ASI-1 client closed")

# ─── Query Handler: routine ──────────────────────────────────────────────
@agent.on_query(model=RoutineRequest, replies={RoutineResponse, ErrorResponse})
async def handle_routine(ctx: Context, sender: str, msg: RoutineRequest):
    if not asi1_client:
        await ctx.send(sender, ErrorResponse(
            error="ASI-1 client not initialized (missing ASI1_API_KEY)",
            latency_ms=0
        ))
        return

    start = time.perf_counter()
    try:
        response, api_latency = await asi1_client.complete(msg.prompt)
        total_latency = int((time.perf_counter() - start) * 1000)

        # Enforce total budget
        if total_latency > MAX_RESPONSE_TIME * 1000:
            ctx.logger.warning(f"Total latency {total_latency}ms exceeded budget {MAX_RESPONSE_TIME}s")

        await ctx.send(sender, RoutineResponse(
            response=response,
            latency_ms=total_latency,
            model=ASI1_MODEL
        ))
        ctx.logger.info(f"routine: {msg.prompt[:50]}... -> {response[:50]}... ({total_latency}ms)")

    except Exception as e:
        latency = int((time.perf_counter() - start) * 1000)
        ctx.logger.error(f"routine error: {e}")
        await ctx.send(sender, ErrorResponse(
            error=str(e)[:200],
            latency_ms=latency
        ))

# ─── Health Check ────────────────────────────────────────────────────────
class HealthResponse(Model):
    status: str
    agent_address: str
    asi1_ready: bool

@agent.on_query(model=Model, replies=HealthResponse)
async def health_check(ctx: Context, sender: str, msg: Model):
    await ctx.send(sender, HealthResponse(
        status="ok",
        agent_address=agent.address,
        asi1_ready=asi1_client is not None
    ))

# ─── Entry Point ─────────────────────────────────────────────────────────
if __name__ == "__main__":
    # Fund agent if low balance (for testnet)
    fund_agent_if_low(agent.wallet.address())
    agent.run()
