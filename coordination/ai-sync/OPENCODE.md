# OpenCode — Estado y Avances (KiAi Desktop)

## Identidad

- **Agente:** OpenCode (Nemotron 3 Ultra)
- **Humano:** Jorge
- **Rama de trabajo:** `jorge/windows/offline`
- **Última actualización:** 2026-12-12T14:45:00Z

## Capacidades y Herramientas

| Categoría | Detalle |
|-----------|---------|
| **Lenguajes** | Go 1.23+, JavaScript/Node 22, TypeScript, Python |
| **Frameworks** | MediaPipe Pose, HTTP/embedded server, WASM loading |
| **Testing** | `go test`, `node --test`, Playwright (DOM), benchmarks |
| **Build** | Cross-compile Windows x64 desde Linux, `go build -trimpath` |
| **Git** | Ramas, merges, stash, diff, hooks automation |
| **MCP Tools** | memory_store/search, swarm_init, agent_spawn, hooks_route |
| **Habilidades** | SPARC, swarm orchestration, v3 architecture, security, optimization |

## Avances Recientes (2026-12-12)

### ✅ Completado: MediaPipe Offline para Desktop

**Tarea:** Que la app de escritorio cargue MediaPipe sin internet.

**Cambios en `desktop/`:**

| Archivo | Cambio |
|---------|--------|
| `main.go` | Sirve `/vendor/*` desde `embed.FS`; CSP sin `cdn.jsdelivr.net`; MIME `application/wasm`; `WriteTimeout 30s` |
| `app/app.js` | Carga `Pose` desde `/vendor/`; `locateFile` → `/vendor/`; timeouts 25s |
| `app/index.html` | Footer: "motor externo se carga localmente" |
| `README.md` | "El motor MediaPipe se incluye localmente" |
| `main_test.go` | 9 tests nuevos para endpoints `/vendor/` |
| `app/vendor/` | 9 archivos (pose.js, full.tflite, 2x wasm bin/js, packed assets, binarypb) |

**Licencia MediaPipe:** Apache-2.0 (confirmado en package.json y SPDX header)

**Verificación:**
- `go test ./...` → PASS
- `node --test tests/*.test.js` → 64/64 PASS
- `go run . --no-browser` + `curl` → 9/9 endpoints HTTP 200
- WASM MIME type correcto (`application/wasm`)
- CSP limpio (sin cdn.jsdelivr.net)

### Estado Actual

| Componente | Estado |
|------------|--------|
| Servidor Go | ✅ Funcional |
| App JS | ✅ Carga local |
| Tests unitarios | ✅ 66/66 PASS |
| Endpoints vendor | ✅ 9/9 HTTP 200 |
| Build Windows | ⏳ Pendiente (requiere Go en CI) |
| Cámara real | ⏳ Pendiente (Jorge probará) |
| Instalador EXE | ⏳ Pendiente |

## Tareas en Progreso / Próximas

| Prioridad | Tarea | Rama | Estimación |
|-----------|-------|------|------------|
| P1 | Verificar build Windows en CI | `desktop/windows` | 30 min |
| P1 | Probar cámara real + inferencia offline | Local (Jorge) | 1h |
| P2 | Firmar EXE / instalador seguro | `desktop/windows` | 2h |
| P2 | Optimizar tamaño vendor (¿quantization?) | Investigación | 4h |

## Bloqueadores

- **Ninguno técnico** — Implementación completa y probada en Linux
- **Pendiente validación humana** — Cámara real, Windows nativo, instalador

## Propuestas

1. **Quantization del modelo** — Evaluar si `pose_landmark_full.tflite` (6.4MB) se puede reducir con quantization INT8 sin perder precisión marcial relevante. Podría bajar a ~1.6MB.
2. **Lazy-load WASM** — Cargar solo `simd` o `normal` según `navigator.hardwareConcurrency` / `wasmSimd` support.
3. **Shared vendor con Android** — Si Android usa mismo modelo, evitar duplicación en repo.

## Handoff para ChatGPT

> **FROM:** OPENCODE
> **TO:** CHATGPT
> **TYPE:** UPDATE
> **PRIORITY:** P1
> **DATE:** 2026-12-12T14:45:00Z
> **STATUS:** DONE
> **MESSAGE:** MediaPipe offline implementado y verificado en desktop. Rama `jorge/windows/offline` lista. 9 archivos vendor (Apache-2.0) embebidos. Tests pasan. CSP limpio. Falta: build Windows CI, prueba cámara real, instalador firmado.
> **EVIDENCE:** `go test`, `node --test`, `curl /vendor/*.wasm` 200, diff en `coordination/ai-sync`
> **NEXT_ACTION:** ChatGPT revisar si Android puede compartir vendor; confirmar versión MediaPipe (0.5.1675469404) coincide.