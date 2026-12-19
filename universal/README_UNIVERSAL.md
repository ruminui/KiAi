# KiAi Universal — Todas las Plataformas

Versión portable multiplataforma de KiAi Desktop. Contiene binarios Go para Windows, Linux y macOS.

## Estructura

```
kiai-universal/
├── kiai.bat              # Launcher Windows
├── kiai.sh               # Launcher Linux/macOS
├── windows/
│   └── amd64/
│       └── KiAi.exe      # Windows x86_64
├── linux/
│   ├── amd64/
│   │   └── KiAi          # Linux x86_64
│   └── arm64/
│       └── KiAi          # Linux ARM64 (Raspberry Pi 4+, etc.)
└── darwin/
    ├── amd64/
    │   └── KiAi          # macOS Intel
    └── arm64/
        └── KiAi          # macOS Apple Silicon (M1/M2/M3)
```

## Uso Rápido

### Windows
```cmd
unzip kiai-universal.zip
cd kiai-universal
kiai.bat
```

### Linux / macOS
```bash
unzip kiai-universal.zip
cd kiai-universal
chmod +x kiai.sh          # Solo la primera vez
./kiai.sh
```

> **Los launchers `kiai.bat` / `kiai.sh` hacen todo automáticamente:**
> 1. Detectan tu SO y arquitectura
> 2. Verifican si el puerto 18743 está libre (evitan 2da instancia)
> 3. Inician el binario correcto para tu plataforma
> 4. Abren el navegador en `http://127.0.0.1:18743`
> 5. **Teardown limpio**: Ctrl+C o cerrar ventana → libera cámara, no deja procesos zombi

## Binarios Incluidos

| Plataforma | Arquitectura | Archivo | Tamaño aprox |
|------------|--------------|---------|--------------|
| Windows | x86_64 | `windows/amd64/KiAi.exe` | 30.7 MB |
| Linux | x86_64 | `linux/amd64/KiAi` | 30.7 MB |
| Linux | ARM64 | `linux/arm64/KiAi` | 30.3 MB |
| macOS | x86_64 | `darwin/amd64/KiAi` | 30.6 MB |
| macOS | ARM64 | `darwin/arm64/KiAi` | 30.4 MB |

## Requisitos

- **Navegador moderno** con WebAssembly y getUserMedia
- **HTTPS o localhost** (requerido para cámara)
- **Puerto 18743 libre** (los launchers verifican automáticamente)

## Verificación SHA-256

Ver tabla en GitHub Release notes para cada binario individual.

## Licencia

Apache-2.0 — Ver repositorio principal.