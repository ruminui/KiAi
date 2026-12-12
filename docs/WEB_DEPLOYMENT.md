# KiAi — entrega web del hackathon

Corte 12/12/2026. Rama web/hackathon basada en integración 67b4996cfa24e9d6566a87ca1503796a2f2e8ca8. No es release.

## Publicación propuesta

Vercel Hobby, proyecto independiente KiAi, raíz del repo, configuración vercel.json. Salida estática android/coach-v0.6/web. Se reutiliza la candidata Android web sin duplicar el motor. Build ejecuta sus pruebas Node y verifica sintaxis. El navegador necesita HTTPS, cámara autorizada y acceso a CDN de MediaPipe y modelo de Google; no afirmar offline web. No requiere claves ni API paga. Antes de activar, verificar plan, protección de previews, dominio y licencias. No publicar hasta cumplir gates.

## Estado de candidata conjunta

PR #6, SHA 67b4996cfa24e9d6566a87ca1503796a2f2e8ca8:
- Android SDK preview CI SUCCESS: https://github.com/ruminui/KiAi/actions/runs/49003246040 (artefacto KIAI-Android-SDK-Preview, ID 16629257015, experimental, no release).
- Windows CI FAILURE: https://github.com/ruminui/KiAi/actions/runs/49003246012 (Browser regression synthetic input; empaquetado omitido).
- Pruebas físicas, aceptación conjunta e instructor pendientes. No distribuir artefactos como final.

## Gate de entrega del enlace

- [ ] Sincronizar esta rama con integración aprobada, sin sobrescribir WIP.
- [ ] Build Vercel verde y URL pública accesible sin cuenta.
- [ ] Probar cámara, permisos denegados, selección de ejercicio, ejemplo, seguimiento, feedback y resultado en navegador móvil y escritorio reales.
- [ ] Probar pérdida de señal, detener y recuperación; documentar dependencia de red.
- [ ] APK y Windows del SHA aprobado: instalación física, hashes, licencia, firma/limitaciones y release.
- [ ] Añadir enlaces de descarga al sitio únicamente después de verificar releases.
- [ ] Confirmar entrega local con organizador. Jornada presencial 10–18 h; premio local USD 200. No se halló plazo local de envío separado en reglas públicas. No confundir con plazo global.
- [ ] Presentación y aprobación final de Luciano/Jorge.

Fuentes: https://www.merryshipmas.com/rules y https://luma.com/he0b0xco
