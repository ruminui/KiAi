# Release Draft v0.3.2 — KiAi

**Fecha:** 2026-12-18  
**Rama:** `orc/reconcile-coach-p0` → `main`  
**Tag:** `v0.3.2-merry-shipmas` (pendiente)

---

## Assets para Release

### 1. kiai-universal.zip (NUEVO — Multiplataforma Completo)
**Tamaño:** 84.7 MB (⚠️ >50 MB, **AVISADO**)  
**SHA-256:** `89074b96c2fc961eab4e1f3faecea4a5b97b821b095775226e0b0c3d94524131`  
**Contenido:** Binarios Go para Windows/Linux/macOS (x86_64 + ARM64) + launchers universales

| Plataforma | Arch | Ruta en ZIP | SHA-256 | Tamaño |
|------------|------|-------------|---------|--------|
| Windows | amd64 | `windows/amd64/KiAi.exe` | `392b55fb1e74f5c34397fdba05591bf154ec2299d95430f9b93d2b4266e793dc` | 30.7 MB |
| Linux | amd64 | `linux/amd64/KiAi` | `c4febca4db3a1f2e78d758630ca4d02f89c704301867d976ae45465cc582c875` | 30.7 MB |
| Linux | arm64 | `linux/arm64/KiAi` | `085632027e9ed71cfe497162ddc4b0683c4c705bd37b224f909a293ba0450b9b` | 30.3 MB |
| macOS | amd64 | `darwin/amd64/KiAi` | `3ad3a11560e4d4b825d3c2559990e8a6c15e47481ce5c2d84a5e571409820a33` | 30.6 MB |
| macOS | arm64 | `darwin/arm64/KiAi` | `037da226d50e504c514a3d3e4273bbc78ea8b0d00630189b513989c5b796a1ef` | 30.4 MB |

**Launchers en raíz del ZIP:**
- `kiai.bat` (Windows) — check puerto 18743, teardown limpio
- `kiai.sh` (Linux/macOS) — check puerto 18743, teardown limpio, detecta arch
- `README_UNIVERSAL.md` — instrucciones paso 1 = elegir carpeta SO, ejecutar launcher

---

### 1b. kiai-universal-lite.zip (NUEVO — Solo x86_64, Conectividad Limitada)
**Tamaño:** 51.1 MB (⚠️ ~50 MB, límite conectividad)  
**SHA-256:** `80b605555aaac4594a0b6ab30c1e62a11cedd0fc4c2f5bd9aab73a9bb61b9b12`  
**Contenido:** Solo arquitecturas x86_64 (Windows, Linux, macOS Intel) — para descargas en redes lentas/limitadas

| Plataforma | Arch | Ruta en ZIP | SHA-256 | Tamaño |
|------------|------|-------------|---------|--------|
| Windows | amd64 | `windows/amd64/KiAi.exe` | `392b55fb1e74f5c34397fdba05591bf154ec2299d95430f9b93d2b4266e793dc` | 30.7 MB |
| Linux | amd64 | `linux/amd64/KiAi` | `c4febca4db3a1f2e78d758630ca4d02f89c704301867d976ae45465cc582c875` | 30.7 MB |
| macOS | amd64 | `darwin/amd64/KiAi` | `3ad3a11560e4d4b825d3c2559990e8a6c15e47481ce5c2d84a5e571409820a33` | 30.6 MB |

**Launchers en raíz del ZIP:** `kiai.bat`, `kiai.sh` (mismos que universal)  
**README:** `README_LITE.md` — explica que NO incluye ARM64 (RPi, M1/M2/M3)

> **Uso recomendado:** Zonas con conectividad limitada, usuarios solo x86_64, distribución offline.

### 2. kiai-web-portable.zip (Actualizado v0.3.2)
**Tamaño:** 12.2 MB  
**SHA-256:** `bc631274883fcfefd5ee0bd513fd33d3530609545d95a57bc9d59ee669dc18a2`  
**Contenido:** PWA completa + binarios embebidos (`kiai-desktop`, `kiai-desktop.exe`) + launchers `kiai.sh`/`kiai.bat` (Adenda 1)

**Binarios en ZIP:**
| Plataforma | Archivo | SHA-256 |
|------------|---------|---------|
| Linux | `kiai-desktop` | `ab2f5945085bb1f9f46a6e0edcee8327a9b646364cfa18c5770f38ed1d88a385` |
| Windows | `kiai-desktop.exe` | `7647fc2b5552b824c308cbcc90d53f614a6fbeb8fc7517f1afcf591d72d864ff` |

---

### 3. kiai-linux-portable.tar.gz
**Tamaño:** 17.1 MB  
**SHA-256:** `c15934b5feb38812ee3b8c27459e827af485f4283ca7130ad54913d1bad031c8`  
**Contenido:** `KiAi-linux` + `install_linux.sh` (auto-descarga + SHA-256 check)

---

### 4. kiai-windows-portable.zip
**Tamaño:** 17.1 MB  
**SHA-256:** `713cac66a87e1358a71444b706ff307bf372d5d050a6b875b41416fee7795737`  
**Contenido:** `KiAi.exe` + `install_windows.bat` (auto-descarga + SHA-256 check)

---

### 5. KiAi-x86_64.AppImage (NUEVO — Linux Universal)
**Tamaño:** 16.3 MB  
**SHA-256:** `0d02774ffef779aaaac8e1f6bfbeb12adedfb9974ff1948fd8f40dcfdc5c68b2`  
**Formato:** AppImage (squashfs gzip, corre en cualquier distro)  
**Contenido:** `KiAi-linux` + desktop entry + icono + AppRun

---

### 6. kiai-apk.zip (PENDIENTE — Android)
**Estado:** ❌ No disponible en este release  
**Nota:** APK separado requerido para Google Play. Desarrollo pendiente (BLK-04: Android MediaPipe offline).  
**Instrucciones:** Se agregará en release v0.3.3+ post-hackathon.

---

## Tabla Resumen SHA-256 (para Release Notes)

| Asset | SHA-256 | Tamaño |
|-------|---------|--------|
| `kiai-universal.zip` | `89074b96c2fc961eab4e1f3faecea4a5b97b821b095775226e0b0c3d94524131` | 84.7 MB ⚠️ |
| `kiai-universal-lite.zip` | `80b605555aaac4594a0b6ab30c1e62a11cedd0fc4c2f5bd9aab73a9bb61b9b12` | 51.1 MB ⚠️ |
| `kiai-web-portable.zip` | `bc631274883fcfefd5ee0bd513fd33d3530609545d95a57bc9d59ee669dc18a2` | 12.2 MB |
| `kiai-linux-portable.tar.gz` | `c15934b5feb38812ee3b8c27459e827af485f4283ca7130ad54913d1bad031c8` | 17.1 MB |
| `kiai-windows-portable.zip` | `713cac66a87e1358a71444b706ff307bf372d5d050a6b875b41416fee7795737` | 17.1 MB |
| `KiAi-x86_64.AppImage` | `0d02774ffef779aaaac8e1f6bfbeb12adedfb9974ff1948fd8f40dcfdc5c68b2` | 16.3 MB |
| `install_linux.sh` | `1e4ed8705ba701978d6cfba75678bc69432f1fb52eaf743cd6ac95537fbedadb` | 3 KB |
| `install_windows.bat` | `1ed7436bc825efa44ec42dc614a17d5ddf6224f626a105fb3a579acdabbde74d` | 1.6 KB |

---

## Verificaciones

- ✅ Tests: 77/77 PASS (75 Node + 2 Go)
- ✅ Build Linux: SUCCESS
- ✅ Build Windows: SUCCESS
- ✅ Node --check: OK
- ✅ git diff --check: CLEAN
- ✅ Launchers: check puerto 18743, teardown limpio, mensaje "KiAi ya está corriendo"
- ✅ Installers: auto-descarga binario desde GitHub Releases + SHA-256 check

---

## Próximos Pasos

1. **DJ revisa** este draft y assets en `dist/`
2. **Publicar release** `v0.3.2-merry-shipmas` en GitHub con assets + tabla SHA-256
3. **APK** — desarrollo post-hackathon (v0.3.3+)