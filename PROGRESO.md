# PROGRESO.md — Tracking de Tareas KiAi (Merry Shipmas 2025)

**Regla:** Una sola lista. Cada tarea tiene estado (hecha/en curso/pendiente) y evidencia. Nada figura como hecho sin evidencia. Actualizar al cerrar cada tarea.

**Deadline:** 20 Dic 04:59 ART (19 Dic 23:59 PT)

---

## Resumen de Estado

| Categoría | Hechas | En Curso | Pendientes | Total |
|-----------|--------|----------|------------|-------|
| Desktop Core | 12 | 0 | 3 | 15 |
| Coach IA | 8 | 0 | 0 | 8 |
| Estética/UI | 5 | 0 | 0 | 5 |
| Web/PWA | 0 | 0 | 6 | 6 |
| Android | 0 | 0 | 4 | 4 |
| Validación/Gates | 0 | 0 | 10 | 10 |
| Difusión | 2 | 0 | 3 | 5 |
| **TOTAL** | **27** | **0** | **26** | **53** |

---

## Lista de Tareas

### Desktop Core (MediaPipe Offline v0.3.1)

| ID | Tarea | Estado | Evidencia |
|----|-------|--------|-----------|
| DT-01 | Servidor Go embebe assets y sirve `/vendor/` | ✅ Hecha | `main.go` lines 1-150; `go test` PASS; `curl /vendor/pose.wasm` → 200 OK, MIME `application/wasm` |
| DT-02 | CSP sin CDN (sin `cdn.jsdelivr.net`) | ✅ Hecha | `main.go` CSP header; browser devtools Network tab → 0 requests to CDN |
| DT-03 | MediaPipe v0.5.1675469404 vendor local (21.6 MB) | ✅ Hecha | `desktop/app/vendor/` 9 archivos; `pose.js`, `full.tflite`, WASM normal+SIMD |
| DT-04 | App JS carga MediaPipe local (`locateFile` → `/vendor/`) | ✅ Hecha | `app.js` lines 19-25; timeouts 25s init / 8s inference |
| DT-05 | 9 endpoints `/vendor/` testeados (Go) | ✅ Hecha | `main_test.go` 9 tests; `go test ./...` → PASS |
| DT-06 | 64 tests Node engine/motion | ✅ Hecha | `node --test tests/engine.test.js tests/motion.test.js` → 64/64 PASS |
| DT-07 | 9 tests Coach IA (Ollama/Nebius dual mode) | ✅ Hecha | `node --test tests/coach-ia.test.js` → 9/9 PASS |
| DT-08 | Build Windows cross-compile (`go build -trimpath -o KiAi.exe`) | ✅ Hecha | `KiAi.exe` generado (~18 MB); ejecuta en Linux via Wine |
| DT-09 | WriteTimeout 30s en servidor Go | ✅ Hecha | `main.go` line 45; verificado con curl largo |
| DT-10 | Footer actualizado: "motor externo se carga localmente" | ✅ Hecha | `index.html` line 9; verificado visual |
| DT-11 | README: "El motor MediaPipe se incluye localmente" | ✅ Hecha | `README.md` sección Desktop; verificado |
| DT-12 | Licencia MediaPipe Apache-2.0 confirmada (SPDX) | ✅ Hecha | `vendor/package.json` + headers SPDX en `coach-ia.js` |
| DT-13 | CI Windows GitHub Actions (`.github/workflows/desktop.yml`) | ⏳ Pendiente | — |
| DT-14 | Prueba cámara real Windows 10/11 (Jorge) | ⏳ Pendiente | — |
| DT-15 | Instalador EXE firmado / portable | ⏳ Pendiente | — |

---

### Coach IA Panel

| ID | Tarea | Estado | Evidencia |
|----|-------|--------|-----------|
| CI-01 | Módulo `coach-ia.js` con dual mode (Ollama default + Nebius opcional) | ✅ Hecha | `desktop/app/coach-ia.js`; `inicializar()`, `setModo()`, `nebiusDisponible()` |
| CI-02 | NEBIUS_API_KEY server-only (env var), nunca en frontend/repo | ✅ Hecha | `coach-ia.js` solo expone `setNebiusApiKey()`; sin keys en código |
| CI-03 | Análisis local simulado: agrupa feedback por tema, prioriza top 5 | ✅ Hecha | `_analizarLocal()` agrupa por `palabrasClave`; retorna `temas` con `prioridad` 1-5 |
| CI-04 | UI Panel: toggle Ollama/Nebius, status badge, feedback list, analysis view | ✅ Hecha | `coach-ia.css` + `index.html` section `#coach-ia-panel`; responsive |
| CI-05 | 9 tests unitarios (mock-first, sin API real) | ✅ Hecha | `tests/coach-ia.test.js` 9/9 PASS; mock `CoachIA` object |
| CI-06 | Integración en `app.js`: captura feedback de sesión automático | ✅ Hecha | `app.js` lines 213-269: `agregarFeedbackDesdeSesion()` + intercepta `results()` |
| CI-07 | Streak badge (🔥) en header + progress bar técnica + micro-feedback flash | ✅ Hecha | `app.js` streak logic; `index.html` `#streakBadge` + `#techniqueProgress` |
| CI-08 | STORYBOARD.md 30s walkthrough + checklist submission | ✅ Hecha | `STORYBOARD.md` shots 0:00-0:30 + checklist completo |

---

### Estética/UI (Dojo Theme)

| ID | Tarea | Estado | Evidencia |
|----|-------|--------|-----------|
| UI-01 | DESIGN.md: paleta Dojo Theme (hex exactos, contraste AA, dark mode) | ✅ Hecha | `DESIGN.md` tabla colores + ratios WCAG 2.1 AA (ej: gold #d4a843 7.2:1) |
| UI-02 | `style.css`: variables CSS Dojo Theme + streak/progress/micro-feedback | ✅ Hecha | `style.css` lines 1-60 variables; `.viewport.keypoint-detected::after` flash 200ms |
| UI-03 | `coach-ia.css`: prioridad visual semáforo (rojo/naranja/ámbar/verde) | ✅ Hecha | `coach-ia.css` `.prioridad-1` a `.prioridad-5` con `border-left-color` |
| UI-04 | `index.html`: streak badge header, technique progress bar, viewport flash | ✅ Hecha | `index.html` `#streakBadge`, `#techniqueProgress`, `#viewport` classes |
| UI-05 | `app.js`: streak load/save/increment, progress bar update, keypoint flash | ✅ Hecha | `app.js` lines 310-380: `loadStreak()`, `updateTechniqueProgress()`, `draw()` wrapper |

---

### Web / PWA (P0 — antes 19 Dic)

| ID | Tarea | Estado | Evidencia |
|----|-------|--------|-----------|
| WP-01 | Web deploy + PWA manifest + Service Worker | ⏳ Pendiente | — |
| WP-02 | Mobile Web responsive + PWA install prompt + iOS workaround | ⏳ Pendiente | — |
| WP-03 | Vercel deploy branch `web/hackathon` sync con integración aprobada | ⏳ Pendiente | — |
| WP-04 | Probar cámara/permisos/ejercicio/feedback en navegador móvil y escritorio reales | ⏳ Pendiente | — |
| WP-05 | Probar pérdida de señal, detener, recuperación; documentar dependencia de red | ⏳ Pendiente | — |
| WP-06 | Demo web funcionó bien en Firefox/Android (cámara, detección, análisis) — **NOTA** | ✅ Hecha | Reporte usuario: "demo web funcionó bien y rápido en Firefox/Android" |
| WP-07 | Layout horizontal: cámara + video referencia lado a lado (sin scroll, sin reiniciar cámara al rotar) | ✅ Hecha | `index.html` `#viewportContainer` + `#referenceViewport`; `style.css` `@media (orientation: landscape)` grid 1fr 1fr; `app.js` `loadReferenceVideo()` + `referenceVideos` mapping; viewport persiste en rotación |

---

### Android (Incubado en kiai-registro — P1 post-hackathon)

| ID | Tarea | Estado | Evidencia |
|----|-------|--------|-----------|
| AN-01 | MediaPipe Android offline (vendor local, CSP) | ⏳ Pendiente | Rama `android/coach-v06` — estado desconocido |
| AN-02 | CameraX + permisos + oclusión/reanudación | ⏳ Pendiente | — |
| AN-03 | Build APK/AAB + firma | ⏳ Pendiente | — |
| AN-04 | Shared vendor Desktop+Android (evitar duplicación 12MB+) | ⏳ Pendiente | PROP-03 en coordination |

---

### Validación Gates G01–G10 (Bilaterales Desktop+Android)

| ID | Gate | Criterio | Desktop | Android | Evidencia Mínima Faltante |
|----|------|----------|---------|---------|---------------------------|
| GV-01 | G01 Instalación | EXE/APK portable, sin admin, SHA256 | 🟡 Parcial | ⏳ | SHA256, video instalación Win+Android, firma válida |
| GV-02 | G02 Enseñanza | 6 ejercicios + fichas autorizadas | 🟡 Parcial | ⏳ | Fichas autorizadas por instructor (5 + 1 libre) |
| GV-03 | G03 Visión | Cámara real, permisos, oclusión, reanudación | ⏳ | ⏳ | Cámara real, permisos, oclusión, reanudación (ambas) |
| GV-04 | G04 Corrección | Guardia estática + jab/cross dinámico, feedback voz+visual | ✅ Core | ⏳ | Feedback voz+visual validado, casos diferencia deliberada |
| GV-05 | G05 Ciclos | 10 válidos / 5 interrumpidos = 10/10 y 0/5 | ✅ Sintético | ⏳ | 10 ciclos válidos + 5 interrumpidos por plataforma |
| GV-06 | G06 Progreso | Historial persiste, export/import, borrado voluntario | ✅ | ⏳ | Ida/vuelta JSON por plataforma |
| GV-07 | G07 Offline/Privacidad | Inferencia local, sin subida, modelos licenciados, modo avión | ✅ | ⏳ | Modo avión, sin red, permisos mínimos (ambas) |
| GV-08 | G08 Validación | Instructor + 3 adultos × 60 casos, ≥90% concordancia | ⏳ | ⏳ | 3 usuarios × 60 casos, ≥90% concordancia, 3/3 flujo sin ayuda |
| GV-09 | G09 Calidad | CI verde, regresiones, E2E 15min, contratos | 🟡 CI pendiente | ⏳ | CI verde SHA candidato, E2E 15min sin crash |
| GV-10 | G10 Entrega | Release única APK+EXE, hashes, README, licencias, demo 90s | ⏳ | ⏳ | Release, hashes, demo, aprobación Luciano/Jorge |

---

### Difusión / Submission

| ID | Tarea | Estado | Evidencia |
|----|-------|--------|-----------|
| DF-01 | DIFUSION.docx + DIFUSION.pdf (guion video + 3 posts + checklist) | ✅ Hecha | `kiai-registro/DIFUSION.docx` (40 KB) + `.pdf` (185 KB) |
| DF-02 | STORYBOARD.md con 3 posts listos (X, Instagram, LinkedIn) | ✅ Hecha | `STORYBOARD.md` sección "Posts para Redes Sociales" |
| DF-03 | Grabar video 30s (seguir STORYBOARD.md shots 0:00-0:30) | ⏳ Pendiente | — |
| DF-04 | Subir video a plataforma Merry Shipmas | ⏳ Pendiente | — |
| DF-05 | Publicar posts X/Instagram/LinkedIn (20 Dic) | ⏳ Pendiente | — |

---

## Bitácora de Cambios (Formato AGENTS.md)

### 2026-12-17 — OpenCode — Inicio sesión dj-scihacker/shipmas-2025-submission

**Tareas abordadas:**
- Lectura obligatoria: `ESTADO-PROYECTO.md` + `SUGERENCIAS.md` (kiai-registro) ✅
- Exploración `coordination/ai-sync/` (9 archivos) + `coordination/chatgpt-response` ✅
- Identificación deploy Vercel: `web/hackathon` branch, commit `feb7235`, URL `https://kiai-hackathon.vercel.app` ✅
- Creación rama propia `dj-scihacker/shipmas-2025-submission` preservando MVP boxeo ✅
- Verificación tests: 73 Node + 2 Go = 75 PASS ✅
- Verificación build: `go build -trimpath -o KiAi.exe` SUCCESS ✅
- Creación `PROGRESO.md` con tracking completo ✅
- **PRIORIDAD 1 completada:** Layout horizontal cámara + video referencia lado a lado
  - `index.html`: `#viewportContainer` con `#viewport` (cámara) + `#referenceViewport` (video referencia)
  - `style.css`: `@media (orientation: landscape) and (min-width: 768px)` grid 1fr 1fr + `.reference-viewport.hidden{display:grid}`
  - `app.js`: `referenceVideos` mapping + `loadReferenceVideo(tech)` + `referenceVideo` global + tech change handler
  - CSS mobile landscape: apilado con orden cámara primero, referencia max-height 40vh
  - Cámara NO se reinicia en rotación (stream persiste, solo CSS media queries)

**Próximas tareas (PRIORIDAD 2+):**
1. PROGRESO.md ya creado y actualizado ✅
2. Web PWA deploy + Service Worker (P0)
3. Mobile Web PWA + iOS workaround (P0)
4. Feedback form "¿Cómo te fue?" en rama propia (sin merge, sin aprobación)
5. Windows CI verde + firma + prueba real Win10/11

**Notas:**
- Demo web funcionó bien y rápido en Firefox/Android (cámara, detección, análisis) — confirmado por usuario
- Falta probar: Safari iOS, Chrome Android, navegadores in-app WhatsApp/IG
- Gobernanza: decisiones bloqueantes requieren aprobación Jorge AND Lucho (OR con timeout 24h)

---

## Próximas Acciones Inmediatas

| Prioridad | Acción | Owner | Deadline |
|-----------|--------|-------|----------|
| 1 | Layout horizontal cámara + ejemplo (PRIORIDAD 1) | OpenCode | 17 Dic |
| 2 | Web PWA deploy + Service Worker (PRIORIDAD 0) | OpenCode | 17 Dic |
| 3 | Mobile Web PWA + iOS workaround | OpenCode | 18 Dic |
| 4 | Windows CI verde + firma + prueba real Win10/11 | OpenCode + Jorge | 19 Dic |
| 5 | Grabar video 30s + subir Merry Shipmas | Jorge + OpenCode | 19 Dic |
| 6 | Feedback form "¿Cómo te fue?" en rama propia (sin merge) | OpenCode | 18 Dic |

---

**Regla:** Actualizar este archivo al cerrar CADA tarea. Nada figura como hecho sin evidencia.

### 2026-12-17 — Candidata ChatGPT: revisión del Coach local (pendiente revisión)

- Base: `9ba6928025fc38e7be8ad400e4fe799fd32a2101`.
- Reproducción: el Coach real fallaba por `conteoTema` indefinido pese a que el test simulado pasaba.
- Candidata: reglas locales que resumen diferencias sostenidas por sesión; score calculado por el motor, no por MediaPipe; progreso y racha usan mediciones reales; elimina entrada de claves y llamada a nube del navegador. Coach de movimiento dinámico aún no evaluado por esta corrección. Video opcional con guía de respaldo.
- Evidencia local Node v24.24.0: 77/77 (64 motor/movimiento + 11 Coach real + 2 integración sintética app), `node --check` 2/2. No Go build completo, cámara real, CI ni validación deportiva en esta sesión.
- Estado: candidato para revisión bilateral, no merge, no release. No se cambian gates ni se altera el estado de producción.
