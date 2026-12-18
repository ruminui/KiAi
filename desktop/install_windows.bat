@echo off
REM KiAi Windows Installer
REM Instala KiAi en %LOCALAPPDATA%\KiAi y crea acceso directo
REM NO auto-instala dependencias (riesgo SmartScreen); documenta requisitos en README del zip.
REM Si KiAi.exe no está local, lo descarga desde GitHub Releases.

@echo off
echo === KiAi Windows Installer ===
echo Binary: KiAi.exe
echo Install dir: %LOCALAPPDATA%\KiAi

REM Check if binary exists locally
if not exist "KiAi.exe" (
    echo ⚠ KiAi.exe no encontrado en el directorio actual
    echo    Intentando descargar desde GitHub Releases...
    echo    URL: https://github.com/ruminui/KiAi/releases/download/v0.3.1-merry-shipmas/KiAi.exe
    
    powershell -Command ^
        "$url = 'https://github.com/ruminui/KiAi/releases/download/v0.3.1-merry-shipmas/KiAi.exe'; ^
         $out = 'KiAi.exe'; ^
         try { Invoke-WebRequest -Uri $url -OutFile $out } catch { Write-Error 'Descarga fallida'; exit 1 }; ^
         if (-not (Test-Path $out)) { Write-Error 'Archivo no creado'; exit 1 }; ^
         $sha = Get-FileHash -Algorithm SHA256 $out | Select-Object -ExpandProperty Hash; ^
         $expected = '1b0ea7a1d662ba872b5f25b202d01a00bcb472466438d6aae4da73b6c616eee7'; ^
         if ($sha -ne $expected) { Write-Error ('SHA-256 mismatch: {0} vs {1}' -f $sha, $expected); Remove-Item $out; exit 1 }; ^
         Write-Host '✓ SHA-256 verificado:' $sha"
    
    if errorlevel 1 (
        echo ERROR: La descarga o verificación falló
        pause
        exit /b 1
    )
)

echo ✓ Binario listo: KiAi.exe
echo.

REM Create install directory
set INSTALL_DIR=%LOCALAPPDATA%\KiAi
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

REM Copy binary
copy "KiAi.exe" "%INSTALL_DIR%\KiAi.exe"

REM Create shortcut on Desktop
powershell -Command "$s=(New-Object -COM WScript.Shell).CreateShortcut('%USERPROFILE%\Desktop\KiAi.lnk'); $s.TargetPath='%INSTALL_DIR%\KiAi.exe'; $s.WorkingDirectory='%INSTALL_DIR%'; $s.Save()"

REM Add to PATH (user scope)
setx PATH "%PATH%;%INSTALL_DIR%"

echo.
echo ✅ Instalación completada
echo   Ejecuta: KiAi (desde terminal) o busca "KiAi" en el menú Inicio
echo.
echo NOTA: La cámara puede no funcionar en Wine. Para testing real, usa Windows nativo.
echo.
echo REQUISITOS (documentados en README_WEB_PORTABLE.md del zip):
echo   - Python 3.x (para servidor web local: python -m http.server 8080 --directory web/public)
echo   - Go (opcional, para recompilar: go build -trimpath -o KiAi.exe .)
echo   - Navegador moderno con soporte WebAssembly y getUserMedia
echo   - HTTPS o localhost (requerido para getUserMedia/cámara)
echo.
echo NOTA CÁMARA: En Wine, la cámara puede no estar disponible o fallar.
echo   Para testing real de cámara, ejecuta en Windows nativo.
echo.
pause