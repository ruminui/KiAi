# STORYBOARD.md — KiAi Coach IA Power-Up Walkthrough (30s Video)

**Deadline:** 19 Dec 23:59 PT (20 Dec 07:59 UTC)  
**Target:** Merry Shipmas Hackathon Submission  
**Format:** Screen-recorded demo, ~30 seconds, no audio required (captions OK)

---

## Shot List (Total: ~30 seconds)

| Time | Shot | Visual | Caption / Overlay |
|------|------|--------|-------------------|
| 0:00–0:03 | **Title Card** | KiAi logo + "Coach IA Power-Up" | "KiAi Boxing Coach — AI-Powered Feedback" |
| 0:03–0:06 | **Desktop App Launch** | Double-click `KiAi.exe` → window opens | "Native Windows app, 100% offline" |
| 0:06–0:10 | **Camera + Skeleton** | Webcam feed + MediaPipe pose overlay | "Real-time pose estimation (MediaPipe, local)" |
| 0:10–0:14 | **Coach IA Panel — Ollama Mode** | Click "Coach IA" tab → shows "Modo: Ollama (Offline)" | "Default: Ollama local LLM ($0, offline)" |
| 0:14–0:18 | **Session Feedback** | Throw jab/cross → feedback appears: "Extiende más el brazo" | "Session feedback grouped by technique" |
| 0:18–0:22 | **Analysis Results** | Click "Analizar" → grouped topics: Guardia (3), Jab (2), Cross (1) | "AI groups feedback by topic, prioritizes top 5" |
| 0:22–0:25 | **Prioritized Fix List** | Shows: 1. Guardia → "Codos pegados", 2. Jab → "Extensión completa" | "3–5 actionable corrections per session" |
| 0:25–0:28 | **Cloud Mode Toggle** | Toggle "☁ Nebius Cloud Mode" → "Modo: Nebius" | "Optional: Nebius cloud (API key server-only)" |
| 0:28–0:30 | **End Card** | KiAi logo + "Apache-2.0" + "Merry Shipmas 2025" | "Open Source • Offline-First • Privacy by Design" |

---

## Technical Details for Recorder

### Required Setup
- Windows 10/11 machine with webcam
- `KiAi.exe` built from `desktop/` folder (`go build -trimpath -o KiAi.exe .`)
- Ollama running locally with a small model (e.g., `llama3.2:1b`)
- Optional: NEBIUS_API_KEY set in server env for cloud mode demo

### Recording Tips
- **Resolution:** 1920×1080 minimum
- **Frame rate:** 30 fps
- **No audio needed** — captions tell the story
- **Speed up** any loading times in post (keep total ≤30s)
- **Show real camera feed** — not a static image

### Key Messages to Convey (Post-Recovery State — Release v0.3.1)
1. **Offline-first:** Works without internet (Ollama default)
2. **Privacy:** Camera feed never leaves machine
3. **Smart grouping:** Feedback auto-categorized by technique
4. **Actionable:** Top 3–5 fixes, not raw data
5. **Optional cloud:** Nebius toggle for enhanced analysis
6. **Open source:** Apache-2.0, community-driven
7. **Dojo Theme:** Refined UI with streak badge, progress bar, micro-feedback
8. **Coach IA 100% Local:** Default Ollama, optional Nebius toggle
9. **Release v0.3.1 Published:** Web/Linux/Windows portable artifacts on GitHub Releases
10. **Sound Spec Defined:** Web Audio API + Web Speech API (spec ready, not implemented)

---

## Caption Text (Copy-Paste Ready)

```
0:00  KiAi Boxing Coach — AI-Powered Feedback
0:03  Native Windows app, 100% offline
0:06  Real-time pose estimation (MediaPipe, local)
0:10  Default: Ollama local LLM ($0, offline)
0:14  Session feedback grouped by technique
0:18  AI groups feedback by topic, prioritizes top 5
0:22  3–5 actionable corrections per session
0:25  Optional: Nebius cloud (API key server-only)
0:28  Open Source • Offline-First • Privacy by Design
```

---

## Submission Checklist (for 19 Dec 23:59 PT / 20 Dec 07:59 UTC)

### 🔴 BLOQUEAN SUBMIT (Debe estar TODO listo)
- [ ] Video recorded (≤30s, MP4, 1080p) — **Owner: Jorge + OpenCode** | **19 Dic**
- [ ] Video uploaded to Merry Shipmas submission platform — **Owner: DJ Scihacker** | **20 Dic 07:59 UTC**
- [ ] Repository public: `ruminui/KiAi` (main + agentverse + powerup-coach-ia + orc/reconcile-coach-p0 branches) — **Owner: OpenCode** | **18 Dic**
- [ ] License: Apache-2.0 with `LICENSE`, `NOTICE`, `CHECKLIST-PI.md` — ✅ **DONE** (commit `af1e3c0`)
- [ ] README: Badges, donation buttons, setup instructions — ✅ **DONE**
- [ ] Desktop: `KiAi.exe` builds, runs, camera works — ✅ **DONE** (build SUCCESS)
- [ ] Tests: 77 passing (64 engine/motion + 11 Coach IA + 2 Coach Integration + 2 Go) — ✅ **DONE**
- [ ] Coach IA: Ollama default + Nebius optional toggle — ✅ **DONE**
- [ ] NEBIUS_API_KEY: server-only, never in repo/frontend — ✅ **DONE**
- [ ] COSTOS.md v2: team-level metrics updated — ✅ **DONE**
- [ ] ESTADO-PROYECTO.md + SUGERENCIAS.md: current session logged — ✅ **DONE**
- [ ] STORE-LISTING.md: Boxing MVP ready for 3 stores — ✅ **DONE**
- [ ] Agentverse branch: `agentverse` pushed (commit `0114ed8`) — ✅ **DONE**
- [ ] Private repo: `DJ-Scihacker/kiai-registro` with onboarding docs — ✅ **DONE**
- [ ] Release v0.3.1: GitHub Release published with artifacts (Web/Linux/Windows) — ✅ **DONE**

### 🟡 ESTÉTICA/UI (Post-recuperación Luciano — ✅ COMPLETADO)
- [x] DESIGN.md creado con paleta Dojo Theme (hex exactos, contraste AA, dark mode)
- [x] style.css actualizado con variables CSS Dojo Theme
- [x] coach-ia.css actualizado con prioridades visuales (rojo/naranja/ámbar/verde)
- [x] index.html: streak badge en header, technique progress bar, micro-feedback classes
- [x] app.js: streak logic, progress bar updates, viewport flash on keypoint detection
- [x] Contraste verificado: todos los colores texto pasan WCAG AA
- [x] Micro-feedback: flash dorado (200ms) en detección, pulso verde en match, sacudida roja en error
- [x] Streak/racha visible en header con animación pulse
- [x] Barra de progreso de técnica (0-100%) con gradiente dorado
- [x] Coach IA 100% Local: Default Ollama, optional Nebius toggle
- [x] Sound Spec Defined: Web Audio API + Web Speech API (spec ready, not implemented)

### 🟢 DIFUSIÓN (Post-submit, mismo día)
- [ ] DIFUSION.docx actualizado con estado post-recuperación — **Owner: OpenCode** | **19 Dic**
- [ ] DIFUSION.pdf convertido desde .docx — **Owner: OpenCode** | **19 Dic**
- [ ] Posts programados: X (Twitter), Instagram, LinkedIn — **Owner: DJ Scihacker** | **20 Dic**

---

## Guía de Difusión — Grabación y Publicación

### 📹 Grabación del Video (30s) — Seguir STORYBOARD.md

**Setup:**
1. Windows 10/11 + webcam conectada
2. `KiAi.exe` compilado (`cd desktop && go build -trimpath -o KiAi.exe .`)
3. Ollama corriendo: `ollama serve` + `ollama run llama3.2:1b`
4. Opcional: NEBIUS_API_KEY en variable de entorno del servidor
5. OBS Studio o Game Bar (Win+G) para grabar 1080p/30fps

**Secuencia de grabación (usar captions del STORYBOARD):**
1. **Title Card** (3s): Logo KiAi + "Coach IA Power-Up"
2. **App Launch** (3s): Doble clic KiAi.exe → ventana abre
3. **Camera + Skeleton** (4s): Activar cámara, mostrar MediaPipe overlay
4. **Coach IA Panel** (4s): Click tab Coach IA, mostrar "Modo: Ollama (Offline, $0)"
5. **Session Feedback** (4s): Tirar jab/cross → feedback aparece
6. **Analysis Results** (4s): Click "Analizar" → temas agrupados con badges
7. **Prioritized Fix List** (3s): Top 3 correcciones con prioridad visual
7. **Cloud Mode Toggle** (3s): Cambiar a Nebius → "Modo: Nebius (Cloud)"
8. **End Card** (2s): Logo + Apache-2.0 + "Merry Shipmas 2025"

**Tips:**
- Grabar en una toma continua, acelerar cargas en post
- No audio necesario — captions cuentan la historia
- Mostrar feed real de cámara, no imagen estática
- Exportar MP4 H.264, ≤30s, 1080p

---

## Caption Text (Copy-Paste Ready)

```
0:00  KiAi Boxing Coach — AI-Powered Feedback
0:03  Native Windows app, 100% offline
0:06  Real-time pose estimation (MediaPipe, local)
0:10  Default: Ollama local LLM ($0, offline)
0:14  Session feedback grouped by technique
0:18  AI groups feedback by topic, prioritizes top 5
0:22  3–5 actionable corrections per session
0:25  Optional: Nebius cloud (API key server-only)
0:28  Open Source • Offline-First • Privacy by Design
```

---

## Post-Recovery Key Messages (Updated)

1. **Offline-first:** Works without internet (Ollama default)
2. **Privacy:** Camera feed never leaves machine
3. **Smart grouping:** Feedback auto-categorized by technique
4. **Actionable:** Top 3–5 fixes, not raw data
5. **Optional cloud:** Nebius toggle for enhanced analysis
6. **Open source:** Apache-2.0, community-driven
3. **Dojo Theme:** Refined UI with streak badge, progress bar, micro-feedback
4. **Coach IA 100% Local:** Default Ollama, optional Nebius toggle
5. **Sound Spec Defined:** Web Audio API + Web Speech API (spec ready, not implemented)

---

## Post-Submission (Incubated in kiai-registro)

| Priority | Item | Target |
|----------|------|--------|
| P1 | Web PWA deploy + Service Worker | Jan 2026 |
| P1 | Mobile Web PWA (iOS install workaround) | Jan 2026 |
| P1 | Android native (MediaPipe offline) | Q1 2026 |
| P1 | iOS native | Q2 2026 |
| P2 | Mac / Linux / BSD builds | H2 2026 |
| P2 | Danza, Lengua de Señas, Fútbol modules | 2026 |
| Legal | Copyright AR (DNDA) deposit | 31 Dec 2025 |
| Legal | Marca "KiAi" INPI (3 clases) | 15 Jan 2026 |

---

**Rule:** This file is the single source of truth for the submission video. Update if shots change.