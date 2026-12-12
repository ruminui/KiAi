# KIAI Coach v0.6 — Android experimental

Recovered v0.5 source and v0.6 reliability changes, separated from the historical v0.2 implementation. The 14 imported files were checked against their original Git blob SHAs. Do not overwrite Windows or v0.2.

## Run locally
From this directory, run `node --test web/tests/*.test.mjs` (Node 22) and `node --check web/src/app.mjs`. For a browser demo use `python -m http.server 8080 -d web`, then open `http://localhost:8080`; camera requires a secure context or localhost. Internet is required for the pinned MediaPipe model and runtime.

## Evidence — 2026-12-12
- 46/46 unit tests passed locally (37 previous plus 9 new). Tests are synthetic math/logic, not validation on athletes.
- Experimental APK v0.6.0-test, application ID `com.kiai.coach`, versionCode 4. SHA-256: `ed7bec33e38d809706d93758c4b0c59678740fdaa2ac938994e5f57f0dd47fd9`.
- APK v2 signature/content digest, ZIP CRC, DEX header/checksum, binary manifest structure and embedded JS syntax verified using the experimental verifier. Same certificate fingerprint as v0.5: `4c6c56e6e1b9e5b64e8522fd414b8ed0454cc1be9184848749b1bf1ec50d7688`.
- `experimental-build/` preserves the exact historical Python emitter/verifier; these scripts still have sandbox-specific paths and require cryptography, Python, Node and a local signing key/certificate. They are NOT a supported Android SDK build. No signing key is committed. Do not treat a newly generated certificate as an update-compatible key.

## Remaining release gates
1. Physical Android: install/update, permissions, model download, live landmarks and voice, stop/background/restart, offline failure recovery.
2. Reproducible standard Android SDK build, hardened WebView, permission and origin review; do not publish experimental APK as production.
3. Instructor-reviewed exercise references, whole-sequence comparison and device-level performance. Current examples are illustrative and do not certify martial arts technique or injury prevention.
4. Offline model packaging and privacy/licensing verification. Publish approved installers only after review. The APK was delivered separately and is not a GitHub Release.

No EXOVIA code or secrets are included. Coordinate with Jorge through review before merging.
