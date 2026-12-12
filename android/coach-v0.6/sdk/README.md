# Android SDK Preview (0.9.1)

Candidate standard Gradle/SDK build of the v0.9 coach, not a release. Keeps the experimental APK intact: debug package `com.kiai.coach.sdk`, name KIAI SDK Preview, separate storage and test signing. A normal debug certificate can vary between runners; uninstall/reinstall preview if necessary. Never claim an update of `com.kiai.coach` without the original signing certificate. Release package is configured but unsigned; no release automation or secret included.

## Build (Linux, JDK 17, Gradle 8.9, Android SDK 35, Node 22, Python 3, curl)
From `android/coach-v0.6/`:

```sh
node --test web/tests/*.test.mjs
python3 -m unittest discover -s sdk -p 'test_*.py' -v
python3 sdk/prepare_assets.py
node --check sdk/generated-assets/src/app.mjs
gradle -p sdk --no-daemon :app:assembleDebug :app:lintDebug
```

Model and runtime are downloaded at build time only. `prepare_assets.py` copies the current web source into a generated directory, switches to local URLs, and records SHA-256 of every asset plus provenance. Gradle rejects missing, modified or stale assets. Versioned URL and npm version are pinned; independent model digest and licensing still need review. The fixture tests do not use actual MediaPipe files. Generated assets are intentionally not committed. Build inputs require Internet; installed app is designed for no INTERNET permission and offline video/model processing. Voice is restricted to installed offline Spanish TTS voices and visual feedback remains available. Verify actual behavior on a device before making offline claims.

Native WebView loads only the packaged HTTPS virtual origin, denies microphone and other permission resources, rejects external resource requests and navigation, disables file/content access and mixed content, and restricts frames via CSP. Camera permission and stop/background behavior require device verification. No account, raw video or landmarks saved; local session summaries only. No signature private key committed.

## Physical acceptance matrix (record device, OS, WebView, APK hash, date, expected/actual; no personal footage)

| Check | Expected | State |
|---|---|---|
| Clean install on two physical phones | Preview installs separately from experimental | OPEN |
| Camera permission deny and retry | Clear error, no score; retry works | OPEN |
| Front and rear camera | Live skeleton, correct mirroring, no audio capture | OPEN |
| Airplane mode after installation | Model loads and tracking works with no network | OPEN |
| Five exercise guides | Correct demonstration; four phases; no false repetitions | OPEN |
| Spanish offline TTS / mute | Audible if installed; visual alternative otherwise; stop silences | OPEN |
| Background, disconnect, restart | Camera and speech stop; no stale score; retry works | OPEN |
| Ten-minute run | No crash, record valid evaluation cadence | OPEN |
| History, restart and clear | Persist complete sessions only, delete on request | OPEN |
| Instructor review / 20 labeled cases | Apply G04/G05/G07 thresholds from definition of done | OPEN |

## Evidence 2026-12-12
80/80 existing Node tests and 6/6 new Python asset tests PASS locally; generated app syntax PASS. Java compilation, actual model preparation, Gradle/lint, signature and physical-device acceptance not run locally: Android SDK/Gradle absent and npm DNS unavailable. GitHub workflow is proposed, no CI PASS assumed. G01/G10/G11 progress only; no release gate closed. Preserve old APK until a verified SDK artifact exists.
