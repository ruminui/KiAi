# KiAi Web Portable

Versión portable de KiAi Web - Coach de movimiento con IA 100% local.

## Uso Rápido (Recomendado) — Launchers Incluidos

```bash
# Descomprimir y entrar al directorio
unzip kiai-web-portable.zip
cd kiai-web-portable

# Linux / macOS
chmod +x kiai.sh          # Solo la primera vez
./kiai.sh                 # Inicia servidor, abre navegador, Ctrl+C para parar

# Windows
kiai.bat                  # Inicia servidor, abre navegador, cierra ventana para parar
```

> **Los launchers `kiai.sh` / `kiai.bat` hacen todo automáticamente:**
> 1. Verifican si el puerto 18743 está libre (evitan segunda instancia)
> 2. Inician `kiai-desktop` / `kiai-desktop.exe` (binario Go embebido)
> 3. Abren el navegador en `http://127.0.0.1:18743`
> 4. **Teardown limpio**: Ctrl+C o cerrar ventana → libera cámara, no deja procesos zombi

## Uso Alternativo (Python)

```bash
# Requiere Python 3
python -m http.server 8080 --directory web/public
# Abrir: http://localhost:8080
```

## Requisitos

### Linux / macOS
- Python 3.x (para `http.server`)
- Go (opcional, para recompilar: `go build -trimpath -o KiAi-linux .`)
- Navegador moderno con soporte WebAssembly y getUserMedia
- HTTPS o localhost (requerido para getUserMedia/cámara)

### Windows
- Python 3.x (para servidor web local: `python -m http.server 8080 --directory web/public`)
- Go (opcional, para recompilar: `go build -trimpath -o KiAi.exe .`)
- Navegador moderno con soporte WebAssembly y getUserMedia
- HTTPS o localhost (requerido para getUserMedia/cámara)
- **NOTA**: En Windows, el instalador NO auto-instala dependencias (riesgo SmartScreen).
  Ver requisitos en este README. El instalador `install_windows.bat` solo copia el binario
  y crea acceso directo; Python/Go deben instalarse manualmente si se necesitan.

## Características

- ✅ 100% Offline tras primera carga (Service Worker + Cache)
- ✅ Coach IA 100% local (Ollama por defecto, Nebius opcional)
- ✅ Dojo Theme: streak badge, progress bar, micro-feedback
- ✅ Coach IA 100% local (Ollama por defecto, Nebius opcional)
- ✅ Feedback real E.compare (issues + score real)
- ✅ Streak/Progress real (score real ≥70)
- ✅ Web PWA instalable (manifest.json, Service Worker, icons 72-512px)
- ✅ Layout horizontal cámara + referencia (landscape)
- ✅ 77 tests PASS (75 Node + 2 Go)
- ✅ Build SUCCESS

## Estructura

```
web/public/
├── kiai.sh             # Launcher Linux/macOS (portable)
├── kiai.bat            # Launcher Windows (portable)
├── kiai-desktop        # Binario Go Linux (servidor embebido)
├── kiai-desktop.exe    # Binario Go Windows (servidor embebido)
├── index.html          # App principal
├── style.css           # Dojo Theme completo
├── sw.js               # Service Worker (cache-first app shell)
├── manifest.json       # PWA Manifest (icons 72-512px)
├── src/
│   ├── app.mjs         # App principal
│   └── coach-ia.mjs    # Coach IA 100% local
├── assets/
│   └── icons/          # Icons SVG 72-512px
└── vendor/             # MediaPipe (offline)
    ├── pose.js
    ├── pose_landmark_full.tflite
    ├── pose_solution_*.wasm
    └── reference/      # Videos de referencia (opcional)
```

## Uso

1. Abrir `http://localhost:8080` en navegador
2. Permitir acceso a cámara
3. Seleccionar ejercicio (guardia, jab, cross, patada, bloqueo, postura)
4. Modo: Postura estática o Secuencia/repeticiones
5. Calibrar referencia (12 muestras) o grabar referencia de movimiento
6. Practicar y recibir feedback en tiempo real

## Coach IA

- Panel "Coach IA" en sidebar derecho
- Modo: Local (Ollama, $0, offline) / Cloud (Nebius, opcional)
- Botón "Analizar y Priorizar" → lista priorizada de correcciones
- Feedback real desde E.compare (issues + score real)
- Streak/Progress basado en score real E.compare (≥70)

## PWA Installation

1. Abrir en Chrome/Edge/Firefox
2. Click en "Instalar" en barra de direcciones
3. Funciona offline tras primera carga

## Licencia

Apache-2.0 - Ver LICENSE en repositorio principal.