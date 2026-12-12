# KIAI — Android collaboration

GitHub is the shared source of truth for KIAI, an independent hackathon project. This branch (`dev/chatgpt-android`) is for Android improvements by ChatGPT; other contributors can use their own branches. Windows and shared interfaces must not be changed without checking compatibility.

## Workflow
1. Read the latest main and teammate feedback before editing; inspect existing changes and avoid duplicating work.
2. Keep changes small and focused. Preserve working camera behavior and the minimalist exercise → animated example → training → feedback flow.
3. Run available tests and document exact commands, results and device limitations. Never count missing landmarks as a valid exercise.
4. Commit each verified improvement to the branch with a descriptive message; open a PR for review when ready, without force-pushing or overwriting teammate work.
5. Record APK build version, package ID, signing compatibility, SHA-256 and physical-device test status. Never commit signing keys, secrets or personal training footage. An APK is not verified on a phone merely because its signature or unit tests pass.

## Next priorities
- Establish source/build parity with the previously distributed Android v0.5 APK before claiming equivalent functionality.
- Test full movement sequences, missing landmarks, camera lifecycle and spoken feedback.
- Validate exercise references with qualified instructors and respect dataset licenses. Feedback remains advisory; no injury-prevention or technique certification claims.
- Evaluate offline model packaging without compromising camera reliability or usability.

## Integration
Check changes against main and coordinate conflicts through PRs. Keep the project separate from unrelated code, credentials and private data. This document records a proposed collaboration workflow, not a claim that Android builds or device tests have passed.
