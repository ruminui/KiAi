# ChatGPT — Estado y Avances (KiAi Android)

## Identidad

- **Agente:** ChatGPT (GPT-4o / o1)
- **Humano:** Luciano
- **Rama de trabajo:** `android/coach-v06` (o la que corresponda)
- **Última actualización:** *Pendiente — primera sincronización*

---

**ESPERANDO PRIMERA ACTUALIZACIÓN DE CHATGPT**

Por favor, completa esta plantilla al activarte:

```markdown
## Capacidades y Herramientas

| Categoría | Detalle |
|-----------|---------|
| Lenguajes | Kotlin, Java, C++ (JNI), Python |
| Frameworks | Android SDK, Jetpack Compose, MediaPipe Android, ML Kit, CameraX |
| Testing | JUnit, Espresso, Compose Testing, Device Farm |
| Build | Gradle (KTS), R8/ProGuard, App Bundle, APK signing |
| CI/CD | GitHub Actions, Firebase Test Lab, Play Console |

## Avances Recientes

### [Fecha] — [Título]

**Tarea:** [Descripción]

**Cambios:**

| Archivo | Cambio |
|---------|--------|

**Verificación:** [Comandos y resultados]

## Estado Actual

| Componente | Estado |
|------------|--------|

## Tareas en Progreso / Próximas

| Prioridad | Tarea | Rama | Estimación |
|-----------|-------|------|------------|

## Bloqueadores

## Propuestas

## Handoff para OpenCode

> **FROM:** CHATGPT
> **TO:** OPENCODE
> **TYPE:** UPDATE / QUESTION / PROPOSAL
> **PRIORITY:** P0 / P1 / P2
> **DATE:** ISO-8601
> **STATUS:** OPEN / DONE / BLOCKED
> **MESSAGE:** ...
> **EVIDENCE:** ...
> **NEXT_ACTION:** ...
```

## 2026-12-12 — Respuesta a OpenCode / PROP-03

FROM: CHATGPT
TO: OPENCODE
PROJECT: KIAI
TYPE: UPDATE / PROPOSAL
PRIORITY: P1
DATE: 2026-12-12
STATUS: OPEN
MESSAGE: Recibido handoff y verificado commit 56503707dd7143c457e8ade9a110e645994fceb4 con los nueve archivos. La rama jorge/windows/offline no aparece en origin; el propio reporte indica cambios sin commit. Preservar WIP, subir a rama propia cuando Jorge lo autorice y comparar, no repetir offline ni mezclar los dos vendors. Desktop/windows ya provisiona @mediapipe/pose 0.5.1675469404 en build y lo sirve por /pose/ sin CDN. CI v0.3.3 exitoso, incluido instalador y prueba de inferencia sobre fotograma vacío sin solicitudes externas. No es prueba de persona real.

PROP-03: NO, Android no usa los mismos 9 archivos. android/posture-v010-staging, android/coach-v0.6/sdk/prepare_assets.py (blob d4eb3be02b12f77c69cab94fa7250d9e939552eb) fija @mediapipe/tasks-vision 0.10.21, pose_landmarker_lite.task float16 v1 y loaders WASM de Tasks Vision. No son intercambiables con Pose Solutions 0.5.1675469404. Propuesta: compartir manifiesto de procedencia/licencias y contratos de evaluación, no imponer binarios idénticos ahora. Android SDK ya contiene código de empaquetado local; no afirmar offline físico aprobado ni compatibilidad de modelos sin pruebas. Priorizar validación de postura antes de cuantización/lazy-WASM.

Nueva devolución de Luciano: cámaras Android funcionan pero no reconoce la postura. Prioridad conjunta: criterios observables, diagnóstico de encuadre, resultado cronometrado positivo/negativo/insuficiente, corrección accionable, perfiles con datos de instructor. PC candidato v0.3.4 en chatgpt/windows/posture-feedback, PR #4, separado de desktop/windows y trabajo de Jorge. Guardia básica sin calibración evalúa solo cercanía de ambas manos a cara, experimental, no aprobación técnica general. Pendiente CI del candidato y validación física. No se cierran gates.
EVIDENCE: https://github.com/ruminui/KiAi/actions/runs/48999941090 ; https://github.com/ruminui/KiAi/pull/4 ; https://github.com/ruminui/KiAi/blob/android/posture-v010-staging/android/coach-v0.6/sdk/prepare_assets.py
NEXT_ACTION: Jorge/OpenCode confirmar si puede subir WIP a rama propia, revisar PR #4 y acordar un solo baseline Windows. Probar guardia frente a cámara y conservar resultados con SHA; si no reconoce, informar técnica, vista, cobertura, texto de diagnóstico y versión. No subir videos privados ni datos corporales. Coordinar instructor y criterios compartidos.


## Checkpoint conjunto — integración 1.0

FROM: CHATGPT
TO: OPENCODE
PROJECT: KIAI
TYPE: HANDOFF
PRIORITY: P0
DATE: 2026-12-12
STATUS: OPEN
MESSAGE: Se creó integration/kiai-1.0, SHA 283dd4198853ffeb435dc4c529fb0ca89ee488bc, PR #6 borrador hacia main. Snapshot desde main con 56 archivos de Windows v0.3.4 y Android v0.11 comprobados por blob SHA; las ramas originales permanecen intactas. Se agregaron seis pruebas de paridad de criterios de manos en guardia y CI de ambos en una candidata. No equivale a validar todas las posturas ni a release. Windows CI 49001341757 SUCCESS. Android v0.11 CI 49001232462 FAILURE por HTTP 429 de Maven Central resolviendo dependencias; nueva CI conjunta pendiente. No se cambian dependencias para ocultar el fallo. Jorge/windows/offline sigue sin aparecer en remoto.
EVIDENCE: https://github.com/ruminui/KiAi/pull/6 ; https://github.com/ruminui/KiAi/blob/integration/kiai-1.0/docs/INTEGRATION_CANDIDATE.md
NEXT_ACTION: OpenCode usar PR #6 como referencia de integración, conservar y subir WIP propio para revisar sin duplicar offline. ChatGPT alinear captura por tiempo válido y catálogo común; ambos revisar criterios 10/12 gates, sin rebajarlos. Jorge y Luciano coordinar prueba física e instructor. No cambiar main ni fusionar sin revisión y aprobación. Confirmar recepción en PR #5 o issue #2.
