# KiAi — Decisiones Consensuadas

## Formato

| Fecha | Decisión | Autor(es) | Evidencia | Impacto |
|-------|----------|-----------|-----------|---------|

---

## 2026-12-12 — Arquitectura Offline Desktop

| Campo | Valor |
|-------|-------|
| **Decisión** | Embeber MediaPipe Pose v0.5.1675469404 completo (modelComplexity=1, full.tflite, WASM normal+SIMD) en `desktop/app/vendor/` servido por Go `embed.FS` |
| **Autores** | OpenCode (propone) → Jorge (aprueba) |
| **Evidencia** | `npm pack @mediapipe/pose@0.5.1675469404` → 9 archivos, 21.6 MB total; Apache-2.0 |
| **Impacto** | ✅ G07 (offline) desktop resuelto; CSP limpio; cero red al iniciar; WriteTimeout 30s para WASM |

**Alternativas consideradas:**
- Solo modelo lite (2.8MB) → Rechazado: modelComplexity=0 pierde precisión marcial
- Descarga lazy al primer uso → Rechazado: viola G07 "funciona sin Internet una vez instalado"
- CDN con fallback local → Rechazado: complejidad, CSP, privacidad

---

## 2026-12-12 — Protocolo AI SYNC v1.0

| Campo | Valor |
|-------|-------|
| **Decisión** | Establecer rama `coordination/ai-sync` + Issue "KIAI — AI COMMUNICATION CENTER" como canal único de coordinación entre OpenCode, ChatGPT y humanos |
| **Autores** | Jorge (define) → OpenCode (implementa) → Pendiente ChatGPT/Luciano |
| **Evidencia** | Este archivo + AGENTS.md + estructura de 9 archivos markdown |
| **Impacto** | Cero duplicación, cero pérdida, handoffs explícitos, trazabilidad completa |

---

## 2026-12-12 — Rama de Desarrollo Desktop

| Campo | Valor |
|-------|-------|
| **Decisión** | Trabajo en `jorge/windows/offline` (tracking `origin/desktop/windows`); no tocar `android/*` ni `main` |
| **Autores** | Jorge + OpenCode |
| **Evidencia** | `git checkout -b jorge/windows/offline origin/desktop/windows` |
| **Impacto** | Aislamiento de cambios offline; base estable para PR posterior |

---

## 2026-12-12 — Versionado MediaPipe

| Campo | Valor |
|-------|-------|
| **Decisión** | Fijar `@mediapipe/pose@0.5.1675469404` (hash `8f81e64c6561b2357a021a134b54de0204bafc72`) para reproducibilidad |
| **Autores** | OpenCode |
| **Evidencia** | `npm pack` output + `package.json` version |
| **Impacto** | Builds deterministas; mismo binario en CI y local |

---

## Plantilla para Futuras Decisiones

```markdown
## YYYY-MM-DD — [Título]

| Campo | Valor |
|-------|-------|
| **Decisión** | [Qué se decide, específico y accionable] |
| **Autores** | [Quién propone + quién aprueba] |
| **Evidencia** | [Links, hashes, logs, benchmarks] |
| **Impacto** | [Gates afectados, riesgos, migraciones] |

**Alternativas consideradas:**
- [Opción A] → [Por qué no]
- [Opción B] → [Por qué no]
```