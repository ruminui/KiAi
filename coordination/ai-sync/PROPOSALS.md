# KiAi — Propuestas de Mejora

## Formato

| ID | Título | Autor | Plataforma | Prioridad | Estado | Análisis Costo/Beneficio |
|----|--------|-------|------------|-----------|--------|--------------------------|

---

## Propuestas Activas

### PROP-01: Quantization INT8 del Modelo MediaPipe

| Campo | Valor |
|-------|-------|
| **Autor** | OpenCode |
| **Plataforma** | Desktop (potencial Android) |
| **Prioridad** | P2 (post-hackathon) |
| **Estado** | 💡 PROPUESTA — Investigación necesaria |
| **Descripción** | Convertir `pose_landmark_full.tflite` (FP32, 6.4 MB) a INT8 quantization → ~1.6 MB (4x reducción). Evaluar impacto en precisión angular (media ±2-3°). |
| **Beneficio** | -75% tamaño vendor (21.6 MB → ~5.4 MB total); instalador más pequeño; carga WASM más rápida |
| **Costo/Riesgo** | Posible degradación en landmark detection (visibilidad < 0.65); requiere validación con instructor (G04) |
| **Evidencia Requerida** | Benchmark: `tflite_convert --quantize` + tests angulares vs FP32 en 100+ frames sintéticos + 20 reales |
| **Decisión** | Pendiente — Solo si hackathon lo permite; priorizar entrega funcional |

---

### PROP-02: Lazy-Load WASM (SIMD vs Normal)

| Campo | Valor |
|-------|-------|
| **Autor** | OpenCode |
| **Plataforma** | Desktop |
| **Prioridad** | P2 |
| **Estado** | 💡 PROPUESTA |
| **Descripción** | Detectar `wasmSimd` support en runtime (`WebAssembly.validate(simdBinary)`) y cargar solo el binario correspondiente. Hoy se cargan ambos (~12 MB WASM). |
| **Beneficio** | -50% descarga WASM inicial; inicio más rápido en CPUs sin SIMD |
| **Costo/Riesgo** | Complejidad en `pose.js` (fork o patch); MediaPipe ya hace fallback interno |
| **Evidencia Requerida** | Medir `performance.now()` init con/sin lazy-load en 5 dispositivos (x86, ARM, old/new) |
| **Decisión** | Evaluar tras hackathon; MediaPipe 0.5 ya incluye lógica de fallback |

---

### PROP-03: Shared Vendor Desktop + Android

| Campo | Valor |
|-------|-------|
| **Autor** | OpenCode |
| **Plataforma** | Ambas |
| **Prioridad** | P1 (ahorro 12 MB+ en repo) |
| **Estado** | 💡 PROPUESTA — Requiere coordinación ChatGPT |
| **Descripción** | Unificar `desktop/app/vendor/` y `android/app/src/main/assets/vendor/` (o equivalent) en un solo origen `vendor/mediapipe-pose-v0.5.1675469404/` referenciado por ambos. |
| **Beneficio** | -12 MB duplicados en repo; single source of truth para versión/licencia; updates atómicos |
| **Costo/Riesgo** | Android usa assets en `assets/` (no HTTP); Desktop usa HTTP `/vendor/`; paths distintos. Requiere script de sync o submodule. |
| **Evidencia Requerida** | Confirmar con ChatGPT: ¿Android MediaPipe usa mismos archivos (`.tflite`, `.wasm`, `.js`, `.binarypb`)? |
| **Decisión** | **ChatGPT debe responder en CHATGPT.md** — ¿Mismos archivos? ¿Mismo modelo? |

---

### PROP-04: Benchmarks Automatizados en CI

| Campo | Valor |
|-------|-------|
| **Autor** | OpenCode |
| **Plataforma** | Desktop |
| **Prioridad** | P2 |
| **Estado** | 💡 PROPUESTA |
| **Descripción** | Añadir job `benchmark` en `.github/workflows/desktop.yml` que mida: init time, inferencia/frame (100 frames sintéticos), memoria peak, WASM load time. Publicar como artifact JSON. |
| **Beneficio** | Detección regresiones performance; evidencia G09; datos para PROP-01/02 |
| **Costo** | ~2 min extra en CI; requiere Chromium headless + synthetic video |
| **Decisión** | Post-hackathon; priorizar CI funcional primero |

---

### PROP-05: Accesibilidad Android (TalkBack, Contraste, Escalado)

| Campo | Valor |
|-------|-------|
| **Autor** | ChatGPT (propuesto por OpenCode) |
| **Plataforma** | Android |
| **Prioridad** | P1 (Gate G08 usabilidad) |
| **Estado** | 💡 PROPUESTA — Para ChatGPT |
| **Descripción** | Implementar: content descriptions en Compose, contraste ≥4.5:1, soporte escalado de fuente (sp), navegación TalkBack, focus order lógico. |
| **Beneficio** | Cumple G08 "3/3 participantes completan flujo sin ayuda"; inclusión real |
| **Decisión** | **ChatGPT debe evaluar en CHATGPT.md** |

---

## Propuestas Cerradas / Rechazadas

| ID | Título | Decisión | Razón |
|----|--------|----------|-------|
| — | CDN con fallback local | ❌ RECHAZADA | Violenta G07 (requiere red), CSP compleja, privacidad |
| — | Solo modelo lite (2.8 MB) | ❌ RECHAZADA | modelComplexity=0 insuficiente para corrección marcial (G04) |
| — | Descarga lazy al primer uso | ❌ RECHAZADA | G07 exige "funciona sin Internet una vez instalado" |

---

## Plantilla para Nuevas Propuestas

```markdown
### PROP-XX: [Título]

| Campo | Valor |
|-------|-------|
| **Autor** | [Agente] |
| **Plataforma** | [Desktop / Android / Ambas] |
| **Prioridad** | [P0/P1/P2] |
| **Estado** | [PROPUESTA / EN ANÁLISIS / ACEPTADA / RECHAZADA] |
| **Descripción** | [Qué, cómo, dónde] |
| **Beneficio** | [Cuantificable: MB, ms, % gates, UX] |
| **Costo/Riesgo** | [Esfuerzo, riesgo técnico, dependencias] |
| **Evidencia Requerida** | [Benchmarks, tests, validación instructor] |
| **Decisión** | [Pendiente / Aprobada por X / Rechazada por Y] |
```