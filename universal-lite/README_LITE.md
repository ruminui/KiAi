# KiAi Universal LITE — Solo x86_64 (Conectividad Limitada)

Versión reducida del paquete universal: **solo arquitecturas x86_64** (Windows, Linux, macOS Intel).
Tamaño: ~45 MB comprimido (vs 84.7 MB universal completo).

## Estructura

```
kiai-universal-lite/
├── kiai.bat              # Launcher Windows
├── kiai.sh               # Launcher Linux/macOS
├── windows/
│   └── amd64/
│       └── KiAi.exe      # Windows x86_64 (30.7 MB)
├── linux/
│   └── amd64/
│       └── KiAi          # Linux x86_64 (30.7 MB)
└── darwin/
    └── amd64/
        └── KiAi          # macOS Intel (30.6 MB)
```

## Uso

Mismo que universal: ejecutar `kiai.bat` (Windows) o `./kiai.sh` (Linux/macOS).

## Qué NO incluye (vs universal completo)

| Arquitectura | Universal | LITE |
|--------------|-----------|------|
| Linux ARM64 (RPi 4+, ARM servers) | ✅ | ❌ |
| macOS ARM64 (M1/M2/M3) | ✅ | ❌ |

## Para qué sirve

- Descarga en conexiones lentas / limitadas
- Usuarios que solo usan x86_64
- Distribución offline (USB, red local)

## Verificación SHA-256

Ver release notes GitHub para cada binario individual.

## Licencia

Apache-2.0
