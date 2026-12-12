$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$root = (Get-Location).Path
function Run-Checked([string]$exe, [string[]]$argv) {
  & $exe @argv
  if ($LASTEXITCODE -ne 0) { throw "Fallo $exe (codigo $LASTEXITCODE)" }
}
if (-not (Get-Command node.exe -ErrorAction SilentlyContinue) -or -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { throw 'Instalar Node.js LTS desde https://nodejs.org/ y reabrir.' }
if (-not $env:JAVA_HOME -and (Test-Path "$env:ProgramFiles\Android\Android Studio\jbr\bin\java.exe")) { $env:JAVA_HOME = "$env:ProgramFiles\Android\Android Studio\jbr" }
if ($env:JAVA_HOME) { $env:Path = "$env:JAVA_HOME\bin;$env:Path" }
if (-not (Get-Command java.exe -ErrorAction SilentlyContinue)) { throw 'Instalar Android Studio o JDK 17.' }
$sdk = $env:ANDROID_HOME
if (-not $sdk) { $sdk = $env:ANDROID_SDK_ROOT }
if (-not $sdk) { $sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
if (-not (Test-Path $sdk)) { throw 'Instalar Android Studio y su Android SDK desde https://developer.android.com/studio' }
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
if (-not (Test-Path "$sdk\platforms\android-35\android.jar") -or -not (Test-Path "$sdk\build-tools\35.0.0\apksigner.bat")) {
  $manager = Get-ChildItem "$sdk\cmdline-tools" -Filter sdkmanager.bat -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $manager) { throw 'En Android Studio > SDK Manager instalar Android SDK Platform 35 y Build-Tools 35.0.0.' }
  Run-Checked $manager.FullName @('platforms;android-35','build-tools;35.0.0')
}
$build = Join-Path $root '.build-local'
New-Item -ItemType Directory -Path $build -Force | Out-Null
$gradle = Join-Path $build 'gradle-8.9\bin\gradle.bat'
if (-not (Test-Path $gradle)) {
  $url = 'https://services.gradle.org/distributions/gradle-8.9-bin.zip'
  $zip = Join-Path $build 'gradle-8.9-bin.zip'
  Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $zip
  $hash = (Invoke-RestMethod -Uri "$url.sha256").Trim().ToLowerInvariant()
  if ((Get-FileHash $zip -Algorithm SHA256).Hash.ToLowerInvariant() -ne $hash) { throw 'SHA256 de Gradle no coincide.' }
  Expand-Archive $zip -DestinationPath $build -Force
}
$vendor = Join-Path $root 'web\vendor'
New-Item -ItemType Directory -Path $vendor -Force | Out-Null
Run-Checked 'npm.cmd' @('pack','@mediapipe/tasks-vision@0.10.21','--pack-destination',$build)
$tgz = Join-Path $build 'mediapipe-tasks-vision-0.10.21.tgz'
Run-Checked 'tar.exe' @('-xzf',$tgz,'-C',$build)
Copy-Item "$build\package\vision_bundle.mjs" $vendor -Force
Copy-Item "$build\package\wasm" $vendor -Recurse -Force
Invoke-WebRequest -UseBasicParsing -Uri 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task' -OutFile "$vendor\pose_landmarker_lite.task"
$tests = @(Get-ChildItem 'web\tests\*.test.mjs' | ForEach-Object { $_.FullName })
Run-Checked 'node.exe' (@('--test') + $tests)
Run-Checked $gradle @('-p','android',':app:assembleDebug','--no-daemon')
$apk = Join-Path $root 'android\app\build\outputs\apk\debug\app-debug.apk'
Run-Checked "$sdk\build-tools\35.0.0\apksigner.bat" @('verify','--verbose',$apk)
$out = Join-Path $root 'KIAI.apk'
Copy-Item $apk $out -Force
Get-FileHash $out -Algorithm SHA256 | Format-List
Write-Host "APK de prueba generado: $out"
