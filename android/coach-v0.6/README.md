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

## Checkpoint v0.7 — 2026-12-12
The active source in this historical directory is now v0.7; v0.6 remains in Git history. Changes: coherent single-side profile sampling, continuous countdown/hold reset after gaps over 350 ms or side changes, immediate cancellation of stale voice on loss of tracking, and filtering of invalid landmarks. No new exercise claims.

Local Node 22.16.0: `node --test web/tests/*.test.mjs` 57/57 PASS (11 new); `node --check web/src/app.mjs` and guide.mjs PASS. Six modified/new source/build files checked against Git blob SHA. Experimental APK v0.7.0-test versionCode 5; package com.kiai.coach; same certificate SHA-256 as v0.6; SHA-256 `948e00414ffab978727950af2997f9e2c35aad8172bd3742a77e0963a996938c`. Local custom verifier PASS for APK v2 signature/digest, ZIP CRC, DEX checksum, embedded JS syntax and binary manifest structure. Simulated browser end-to-end run timed out; not passed. Physical camera, voice, install/update and standard SDK build still unverified. APK distributed separately, not a GitHub Release.

G06/G07/G08/G10 improved, but no acceptance gate closed: no full movement validation or physical evidence. Keep PR #1 for team review; no merge or production publication. Main and Windows untouched.

## Checkpoint v0.8 — 2026-12-12
- Adds experimental four-phase sequence coverage and motion evidence (start, peak, return) alongside hold counters. Missing samples, phase skips and gaps prevent complete sequence credit. Static holding alone does not earn matching movement credit. In synthetic exact-guide samples, guard, flex, open and reach have angular motion evidence; base lacks sufficient angular change and needs a separate relative foot-spacing metric. Not sports validation.
- Adds local history for completed sessions: date, exercise, elapsed duration, observed/matched holds and sequences; 50 records maximum, confirmed deletion, handling of corrupt/denied storage, no video or raw landmarks retained. Cancelled/incomplete sessions are not saved. Actual Android WebView persistence needs verification.
- Node 22.16.0: `node --test web/tests/*.test.mjs` 69/69 PASS (+12); app.mjs syntax PASS. Six changed/new files checked against local Git blob hashes. Experimental APK v0.8.0-test, versionCode 6, package com.kiai.coach, SHA-256 `eec89b2a4f9d248cc0b4f6af4ac4ba0f687c41bf120f9ee051ada16d2edd825a`. Custom verifier passed APK v2 signature/digest, ZIP CRC, DEX checksum, embedded JS syntax and binary manifest structure; signed with existing test key. Chromium UI history check blocked by ERR_BLOCKED_BY_ADMINISTRATOR on localhost; not passed. Physical install/update, camera, voice, storage and SDK build remain open.
- G07/G09/G10 advanced; no full release gate closed. PR #1 remains open for review. Main and Windows untouched. APK delivered separately; no GitHub Release.

## Checkpoint v0.9 — 2026-12-12
- Base exercise now requires measured lateral ankle separation projected onto the shoulder axis, normalized by shoulder width. Signed projection rejects crossed ankles; missing, offscreen or degenerate landmarks invalidate assessment. Opening and return require a change of at least 0.25 shoulder widths, peak at least 1.15 and return within 0.20; these are illustrative heuristics, not validated martial arts or safety thresholds. Static wide stance or motion in depth alone cannot earn sequence credit. Four other exercises retain angular sequence evaluation.
- Local Node 22.16.0: 80/80 tests PASS (+11), syntax PASS. Separate exact-schematic input replay 5/5 exercises matched; not evidence of accuracy on human movements. Six changed/new files verified by Git blob SHA. APK v0.9.0-test, versionCode 7, com.kiai.coach, SHA-256 a6975103b2249e772c7afb9172630c40787c5d4f3444a66e977293192a78fe7d. Custom verifier passed APK v2 signature/digest, ZIP CRC, DEX header/checksum, embedded JS syntax and binary manifest structure. Existing test certificate fingerprint unchanged. Chromium UI attempt blocked by ERR_BLOCKED_BY_ADMINISTRATOR; actual Android camera, installation, history and voice unverified. No standard SDK build or sports validation yet.
- G07/G10 implementation advanced, no full gate closed. Main/Windows untouched; PR #1 remains open for review; APK delivered in chat, not a GitHub Release. Next priority: standard SDK build plus physical test matrix and instructor reference approval rather than expanding scope.

## Checkpoint v0.10 — 2026-12-12
User reported that the front and rear cameras and motion tracking work on the previous delivered app, but that feedback does not clearly confirm a correct posture or explain errors. This is user-reported physical evidence, not an independently verified device test; exact device/OS/build SHA not recorded in that report.

Default posture mode: 5 seconds preparation after valid initial framing, followed by a fixed 8-second assessment window. Local in-memory aggregation of valid joint measurements and time-bracketed samples; no video recording or upload. At least 70% valid observation and 30 valid samples are required before giving a verdict; >=80% simultaneous agreement with the illustrative reference is the positive criterion. Missing frames, long gaps and anatomical side changes cannot earn credit. Reports evaluated areas, prioritized corrections, percentage of observed time and percentage of agreement; no score for insufficient coverage. Voice announces preparation and final result (if available); the existing guided movement mode remains selectable. Session summary is saved locally, not the captured measurements. Thresholds and reference poses are engineering heuristics, not instructor-certified martial arts correctness.

Local verification: 99/99 Node tests PASS (80 prior + 16 posture logic + 3 synthetic controller/DOM tests); 6/6 Python asset-fixture tests PASS. Synthetic controller tests cover countdown, positive verdict, specific hand correction, insufficient visibility, history and camera/model release; not physical camera, real browser, actual MediaPipe inference or audible TTS. Experimental APK v0.10.0-test versionCode 8, com.kiai.coach, SHA-256 0e89b890a11971c6ff4289c42980ed32466bd1d912b2a22ddd2f834e07716696; custom APK v2 signature/digest, ZIP CRC, DEX header/checksum, embedded JS syntax and manifest structure verified. Same local test key; update install remains device-dependent. SDK asset preparation updated to v0.10 and SDK candidate versionCode 9. Previous SDK workflow 48998329162 finished success before this change; not evidence for v0.10. New build and physical/instructor validation pending. G07/G08/G09/G10 advanced, no complete gate closed.
