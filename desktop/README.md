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

## Checkpoint 2026-12-12 — v0.3.1 desarrollo

- Restaurados los seis archivos de la app web, el servidor/instalador Go, go.mod, dos suites JS, pruebas Go y prueba DOM con datos sintéticos.
- Nueva guía de seis ejercicios con instrucciones adaptadas al modo estático o movimiento. No constituye demostración de experto ni referencia marcial validada. Limpieza de ángulos anteriores al cambiar técnica.
- En Linux: 59/59 pruebas Node, 2/2 pruebas Go, 12/12 comprobaciones DOM Chromium con datos sintéticos; compilación cruzada Windows x64 exitosa. Los seis archivos web, go.mod y tres archivos de pruebas JS/DOM coinciden byte a byte por hash Git con la copia probada. Los archivos Go remotos fueron transcritos con distinto formato y su CI aún debe confirmarse.
- Workflow Windows: .github/workflows/desktop.yml; comprobar ejecución y artefactos antes de considerar el build remoto válido.

### Construcción local desde desktop/

Requisitos de desarrollo: Go 1.23+ y Node 22. No se requiere Python para ejecutar la app; la prueba DOM opcional usa Python/Playwright y Chromium.

```powershell
node --test tests/engine.test.js tests/motion.test.js
go test ./...
go build -trimpath -o KiAi.exe .
Copy-Item KiAi.exe Instalar.exe
```

En Windows: ejecutar KiAi.exe para modo portable, o Instalar.exe para instalación por usuario. Cerrar versiones anteriores si ocupan el puerto 18743. Se requiere conexión para descargar MediaPipe; cámara y correcciones reales, instalación, firma, validación marcial, referencias demostrativas aprobadas y compatibilidad Android pendientes. No se subieron binarios de la copia local ni se creó release. Los videos no se deben publicar.
