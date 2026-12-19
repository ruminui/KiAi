@echo off
setlocal EnableDelayedExpansion

:: KiAi Universal Launcher for Windows
:: Detects arch, checks port 18743, starts correct binary, opens browser

set "PORT=18743"
set "EXE=windows\amd64\KiAi.exe"
set "URL=http://127.0.0.1:%PORT%"

:: Get script directory
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%"

:: Check if port is already in use
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%PORT%"') do (
    set "PID=%%a"
)

if defined PID (
    echo KiAi ya esta corriendo (PID %PID% en puerto %PORT%).
    echo.
    echo Abriendo navegador en %URL%...
    start "" "%URL%"
    exit /b 0
)

:: Check if executable exists
if not exist "%EXE%" (
    echo Error: No se encontro %EXE% en %SCRIPT_DIR%
    echo Estructura esperada:
    echo   %SCRIPT_DIR%\%EXE%
    pause
    exit /b 1
)

echo Iniciando KiAi Desktop (Windows/amd64) en puerto %PORT%...
start "" "%EXE%"

:: Wait a moment for server to start
timeout /t 2 /nobreak >nul

echo Abriendo navegador en %URL%...
start "" "%URL%"

echo.
echo KiAi Desktop iniciado (Windows/amd64).
echo Para detener: Ctrl+C en la ventana del servidor, o cierra esta ventana.
echo.
pause