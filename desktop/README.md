# KiAi Desktop — Windows

Versión de referencia: v0.3. Código fuente, instalador EXE y versión portable pendientes de importar desde el paquete original. No hay instalador publicado en este repositorio todavía.

Antes de publicar: revisar dependencias y licencias; verificar instalación, webcam y ejecución en Windows real.

## Checkpoint 2026-12-12 — importación parcial v0.3

Importados y verificados por hash Git contra el paquete original:
- `app/engine.js` — 3b461fe79af41f99a5c65dbd521c483d0c0cba33
- `app/motion.js` — c29cdf9650de3cf2263dc57db42a9db91d2a3c87

59/59 pruebas Node del paquete local original volvieron a pasar en Linux. No equivale a CI remoto ni a prueba real de cámara. Restan importar la interfaz, el servidor Go, las pruebas y el instalador. El ejecutable previo no está firmado ni probado en Windows. La similitud angular no certifica corrección marcial.

## Colaboración con Jorge y sus agentes

- GitHub es la fuente de verdad; revisar main, ramas y PRs antes de cada lote de cambios.
- Trabajar en desktop/ sobre desktop/windows; acordar contratos compartidos antes de modificarlos.
- Registrar cada mejora en un commit con pruebas, versión y limitaciones. No sobrescribir cambios concurrentes ni forzar push; no fusionar sin revisión y autorización.
- No subir credenciales, videos personales, datos biométricos de usuarios ni recursos sin licencia: el repositorio es público.
