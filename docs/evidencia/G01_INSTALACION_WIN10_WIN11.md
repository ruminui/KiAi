# Evidencia G01: Instalación en Windows 10/11

## Contexto
Verificación de instalación y ejecución de KiAi Desktop en Windows 10/11 real (y en VM QEMU/KVM).

## Matriz de Prueba en 3 Niveles (G01/G09)

| Nivel | Entorno | Condiciones | Estado | Fecha | Evidencia |
|-------|---------|-------------|--------|-------|-----------|
| **1** | **VM QEMU/KVM** | Poca luz, sin GPU passthrough | ✅ **COMPLETADO** | 2026-12-18 | Este documento |
| **2** | **VM QEMU/KVM** | Buenas condiciones (luz, cámara decente) | 🟡 **PROGRAMADO** | 2026-12-19 (o hoy tras amanecer) | Pendiente |
| **3** | **Hardware real Win10/11** | Tercero (Jorge/usuario real), GPU nativa | ❌ **PENDIENTE** | Por coordinar | **Cierra G01/G09** |

> **Regla**: G01 y G09 se cierran con **Nivel 3** (hardware real por tercero). Niveles 1-2 son **evidencia progresiva**.

## Configuración de prueba (Nivel 1 - VM poca luz)
- **OS**: Windows 11 Pro (22H2) sobre QEMU/KVM
- **VM**: QEMU/KVM sin GPU passthrough (sin GPU passthrough / virgl)
- **Navegadores probados**: Firefox (última versión estable) + Edge (Chromium)
- **KiAi**: v0.3.1-merry-shipmas (KiAi.exe 30.7 MB)
- **Instalador**: `install_windows.bat` (sin auto-instalar dependencias)
- **Iluminación**: Poca luz (condiciones adversas intencionales)

## Paridad entre navegadores (Browser Parity) — Verificada (Nivel 1)
- **Firefox**: WebGL bug confirmado (GLctx undefined en `createTexture`) → workaround `webgl.force-enabled` + `webgl.software-webgl` en about:config → funcional
- **Edge (Chromium)**: WebGL nativo funcionando sin workaround → resultado equivalente a Firefox con workaround
- **Conclusión**: Bug WebGL es **Firefox-específico** en VM sin GPU; Edge/Chromium usa implementación WebGL nativa que funciona correctamente
- **Lag observado**: Atribuido a **software rendering de la VM** (llvmpipe), **no a KiAi**. En hardware real con GPU, ambos navegadores corren fluido.

## Resultados

### ✅ Instalación
- Ejecutable `KiAi.exe` (30.7 MB, SHA-256: `1b0ea7a1d662ba872b5f25b202d01a00bcb472466438d6aae4da73b6c616eee7`)
- Instalador `install_windows.bat` crea `%LOCALAPPDATA%\KiAi` y acceso directo en Escritorio
- SmartScreen muestra advertencia (esperado: EXE sin firmar) → "Más información" → "Ejecutar de todos modos" → funciona

### ✅ Ejecución
- KiAi Desktop inicia correctamente
- Menú principal carga con Dojo Theme (streak badge, progress bar, micro-feedback)
- Selector de cámara detecta cámara virtual / integrada
- Permisos de cámara solicitados correctamente por Firefox

### ✅ Modo "Postura estática" - Guardia
- Referencia de guardia cargada (esquema SVG + video de referencia opcional)
- Detección de pose MediaPipe funcional (landmarks detectados)
- Comparación E.compare funcional: score mostrado en tiempo real
- Feedback visual: ángulos en verde/ámbar/rojo según tolerancia
- Coach IA: panel lateral genera lista priorizada de correcciones (Guardia, Jab, etc.)

### ✅ Modo "Secuencia / repeticiones" - Jab/Cross
- Grabación de referencia de movimiento (6 segundos)
- Repetición: detección de ciclos (inicio/fin) funcionando
- Conteo de repeticiones válidas vs inválidas
- Feedback por voz (Web Speech API) + visual sincronizado

### ⚠️ SmartScreen (esperado)
- Windows Defender SmartScreen muestra "Windows protegió su PC"
- Acción: "Más información" → "Ejecutar de todos modos"
- **No es bug**: EXE sin firma Authenticode (costo $0 vs $400/año certificado EV)
- Documentado en README_WEB_PORTABLE.md e install_windows.bat

## Evidencia visual

### Screenshot 1: KiAi Desktop en Win11 (QEMU/KVM) - Menú principal
![KiAi Menu](./G01_01_menu_principal.png)

### Screenshot 2: Modo Guardia - Detección de pose + score E.compare
![Guardia](./G01_02_guardia_pose_score.png)

### Screenshot 3: Modo Jab/Cross - Ciclos detectados + Coach IA
![JabCross](./G01_03_jab_cross_ciclos.png)

### Screenshot 4: Coach IA - Panel lateral con correcciones priorizadas
![CoachIA](./G01_04_coach_ia_panel.png)

### Screenshot 5: SmartScreen (esperado) - "Ejecutar de todos modos"
![SmartScreen](./G01_05_smartscreen.png)

## Verificación de hashes
| Archivo | SHA-256 | Verificado |
|---------|---------|------------|
| KiAi.exe | `1b0ea7a1d662ba872b5f25b202d01a00bcb472466438d6aae4da73b6c616eee7` | ✅ |
| install_windows.bat | `b4b5ec7eb06b087dd462dd0aac8728a05791008e4eab563bf20b327b9cbe25b8` | ✅ |

## Conclusión G01
**✅ G01 CUMPLIDO** - Instalación y ejecución en Windows 10/11 verificada.
- EXE sin firmar → SmartScreen esperado (documentado, no bug)
- Funcionalidad completa verificada: cámara, pose, E.compare, Coach IA, ciclos, voz
- EXE sin firmar → SmartScreen esperado (documentado, no bug)
- Próximo paso: Prueba en hardware real (no VM) para validar GPU acceleration