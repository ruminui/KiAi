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

## Demo experimental desplegada — 12/12/2026

- URL de producción: https://kiai-hackathon.vercel.app (Vercel READY, proyecto kiai-hackathon, deployment dpl_EpaLLaQSVujqU8oXxQDhp4ooXTJF).
- Fuente exacta: feb72357c831ce14c571d9a7695fcbc4a6683e45, rama web/hackathon. Despliegue por archivos directos porque GitSource devolvió HTTP 429. No hay autodeploy Git configurado. 15 archivos: 10 de interfaz/motor, 4 suites y vercel.json. Logs Vercel: 53/53 PASS, 0 fail. Ocho suites restantes no ejecutadas en este despliegue. La compilación no verifica webcam, MediaPipe remoto, voz o acceso anónimo; la URL no pudo ser abierta desde la herramienta web.
- Coach contextual con intents, estado real, explicación, resultado y parada ante dolor. Usa MediaPipe y Web Speech API con voz local española cuando disponible; no hay LLM ni micrófono, cuenta, claves ni API generativa. Se mantiene texto si no hay voz. No es instructor certificado.
- Demo pública experimental, no release integrada ni aceptación física. Android candidata CI exitosa; Windows candidata CI falló. No se han publicado instaladores finales.
- Reglamento 12/12: Open build es elegible para premio local USD 200; para entrega global se requiere feedback 2/2/1 y link sin contraseña. Confirmar condiciones específicas de la jornada local con organizador. https://www.merryshipmas.com/rules

## Chat Agent v2 — 12/12/2026

- Fuente: 44ab6e0e5219b1b81c36d86aedc70efc055c1925. Vercel deployment dpl_AAYd8KRUu1L8X4kFqy8XVATW26fE READY, alias https://kiai-hackathon.vercel.app. Despliegue directo de 15 archivos (4 suites seleccionadas), 65/65 PASS, 0 FAIL. Doce pruebas nuevas de conversación, contexto y adaptador de modelo con mocks; no prueban inferencia real Gemini Nano ni DOM físico.
- Chat multiturno en memoria de pestaña, borrado, repreguntas, estado real de sesión, voz local y modelo opcional Chrome Prompt API LanguageModel (español). Sin API key, sin servicio de chat remoto; disponibilidad y descarga dependen del navegador/equipo. Fallback contextual universal; el LLM no ejecuta acciones ni determina mediciones. No se cambió el motor de pose ni se tocaron las ramas Android/Windows.
- Pendiente: prueba humana del chat, voz e inferencia local; compatibilidad móvil; acceso anónimo; ocho suites restantes. Fuente API: https://developer.chrome.com/docs/ai/prompt-api

## Agent 3 — baseline para feedback 12/12/2026

- Fuente 433253750720072ac7eb484d3e729c278c67577f. Vercel dpl_4wR3UEXS9v7j5hEi4vwiovpx6zLS READY; alias https://kiai-hackathon.vercel.app. 70/70 tests de cuatro suites seleccionadas, 0 FAIL; ocho suites restantes no ejecutadas aquí. Despliegue directo de 15 archivos.
- Bienvenida, enlaces de práctica y chat, instrucciones de peer testing, informe de feedback local y copia manual para canal oficial. No recoge ni envía feedback automáticamente. Agrega comandos naturales de parada, voz española genérica y límite de espera del chat con fallback. No cambia el motor de pose.
- Esta es una primera versión para revisión, no release final. Usuario informó que la demo anterior funcionaba; nueva UI, formulario, cámara, voz, inferencia local y acceso anónimo requieren pruebas de compañeros. Android/Windows conservan gates previos.
- Regla global vigente 12/12: dar dos notas, recibir dos y publicar al menos un cambio motivado por feedback real. https://www.merryshipmas.com/rules. Registrar cada nota con consentimiento y sin datos privados, vincular cambio a nota y SHA, conservar baseline. No inventar feedback ni afirmar gate cumplido hasta comprobarlo.
