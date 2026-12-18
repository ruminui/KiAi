@echo off
setlocal EnableDelayedExpansion

:: KiAi Launcher for Windows
:: Checks if port 18743 is free, starts kiai-desktop.exe, opens browser

set "PORT=18743"
set "EXE=kiai-desktop.exe"
set "URL=http://127.0.0.1:%PORT%"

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
if not exist "%~dp0%EXE%" (
    echo Error: No se encontro %EXE% en %~dp0
    echo Asegurate de que %EXE% esta junto a este launcher.
    pause
    exit /b 1
)

echo Iniciando KiAi Desktop en puerto %PORT%...
start "" "%~dp0%EXE%"

:: Wait a moment for server to start
timeout /t 2 /nobreak >nul

echo Abriendo navegador en %URL%...
start "" "%URL%"

echo.
echo KiAi Desktop iniciado.
echo Para detener: Ctrl+C en la ventana del servidor, o cierra esta ventana.
echo.
pause