@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\build-windows.ps1"
if errorlevel 1 echo ERROR: No se pudo generar el APK. Revisar el mensaje anterior.
pause
