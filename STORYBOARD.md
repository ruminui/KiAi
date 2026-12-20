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

### Key Messages to Convey
1. **Offline-first:** Works without internet (Ollama default)
2. **Privacy:** Camera feed never leaves machine
3. **Smart grouping:** Feedback auto-categorized by technique
4. **Actionable:** Top 3–5 fixes, not raw data
5. **Optional cloud:** Nebius toggle for enhanced analysis
6. **Open source:** Apache-2.0, community-driven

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
- [ ] Repository public: `ruminui/KiAi` (main + agentverse + powerup-coach-ia + dj-scihacker/shipmas-2025-submission branches) — ✅ **DONE** (all branches in origin)
- [ ] License: Apache-2.0 with `LICENSE`, `NOTICE`, `CHECKLIST-PI.md` — ✅ **DONE** (commit `af1e3c0`)
- [ ] README: Badges, donation buttons, setup instructions — ✅ **DONE**
- [ ] Desktop: `KiAi.exe` builds, runs, camera works — ✅ **DONE** (build SUCCESS)
- [ ] Tests: 75 passing (64 engine/motion + 9 Coach IA + 2 Go) — ✅ **DONE**
- [ ] Coach IA: Ollama default + Nebius optional toggle — ✅ **DONE**
- [ ] NEBIUS_API_KEY: server-only, never in repo/frontend — ✅ **DONE**
- [ ] COSTOS.md v2: team-level metrics updated — ✅ **DONE**
- [ ] ESTADO-PROYECTO.md + SUGERENCIAS.md: current session logged — ✅ **DONE**
- [ ] STORE-LISTING.md: Boxing MVP ready for 3 stores — ✅ **DONE**
- [ ] Agentverse branch: `agentverse` pushed (commit `0114ed8`) — ✅ **DONE**
- [ ] Private repo: `DJ-Scihacker/kiai-registro` with onboarding docs — ✅ **DONE**

### 🟡 ESTÉTICA/UI (Nuevos requisitos - prioridad tras submit blockers)
- [ ] DESIGN.md creado con paleta Dojo Theme (hex exactos, contraste AA, dark mode) — ✅ **DONE**
- [ ] style.css actualizado con variables CSS Dojo Theme — ✅ **DONE**
- [ ] coach-ia.css actualizado con prioridades visuales (rojo/naranja/ámbar/verde) — ✅ **DONE**
- [ ] index.html: streak badge en header, technique progress bar, micro-feedback classes — ✅ **DONE**
- [ ] app.js: streak logic, progress bar updates, viewport flash on keypoint detection — ✅ **DONE**
- [ ] Contraste verificado: todos los colores texto pasan WCAG AA — ✅ **DONE**
- [ ] Micro-feedback: flash dorado (200ms) en detección, pulso verde en match, sacudida roja en error — ✅ **DONE**
- [ ] Streak/racha visible en header con animación pulse — ✅ **DONE**
- [ ] Barra de progreso de técnica (0-100%) con gradiente dorado — ✅ **DONE**

### 🟢 DIFUSIÓN (Post-submit, mismo día)
- [ ] DIFUSION.docx generado con guion video + 3 posts redes + checklist — **Owner: OpenCode** | **19 Dic**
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
8. **Cloud Mode Toggle** (3s): Cambiar a Nebius → "Modo: Nebius (Cloud)"
8. **End Card** (2s): Logo + Apache-2.0 + "Merry Shipmas 2025"

**Tips:**
- Grabar en una toma continua, acelerar cargas en post
- No audio necesario — captions cuentan la historia
- Mostrar feed real de cámara, no imagen estática
- Exportar MP4 H.264, ≤30s, 1080p

---

### 📱 Posts para Redes Sociales (Listos para Copiar/Pegar)

#### Post 1 — X (Twitter) / Thread
```
🥊 KiAi Boxing Coach — Merry Shipmas 2025 submission

Native Windows app, 100% offline, privacy-first. Real-time pose estimation with MediaPipe + AI-powered feedback via local Ollama ($0) or optional Nebius cloud.

🎯 Coach IA groups session feedback by technique → prioritized fix list (3-5 corrections)
🔒 Camera feed never leaves your machine
⚡ Task real < 20s non-negotiable
📜 Apache-2.0 open source

#MerryShipmas #AI #Boxing #OpenSource #OfflineFirst #PrivacyByDesign

🔗 Demo: [link to video]
🔗 Repo: https://github.com/ruminui/KiAi
```

#### Post 2 — Instagram (Carousel: video clip + 2-3 screenshots)
```
🥋 KiAi: Tu entrenador de boxeo con IA offline

Swipe 👉 para ver:
1. Demo en vivo: cámara + esqueleto MediaPipe
2. Coach IA: feedback agrupado por técnica
3. Correcciones priorizadas: top 3 fixes accionables
4. Toggle Ollama (offline, $0) ↔ Nebius (cloud)

✨ Características clave:
• 100% offline por defecto (Ollama local)
• Pose estimation en tiempo real
• Feedback de voz + visual
• Historial local persistente
• Código abierto Apache-2.0

#Boxing #AI #MachineLearning #OfflineAI #Privacy #OpenSource #MerryShipmas #KiAi #EdTech #FitnessTech
```

#### Post 3 — LinkedIn (Professional)
```
Introducing KiAi — An AI-powered boxing coach that runs 100% offline on your machine.

Built for Merry Shipmas 2025 hackathon, KiAi demonstrates that privacy-first AI for movement analysis is not only possible but practical:

🔧 Tech Stack:
• MediaPipe Pose (local, WebAssembly)
• Go desktop wrapper (Wails-like, no Electron)
• Ollama for local LLM inference ($0 marginal cost)
• Optional Nebius cloud for enhanced analysis
• Apache-2.0 licensed

🎯 Key Innovation:
The Coach IA panel automatically groups session feedback by technique (guard, jab, cross, kick, block) and generates a prioritized fix list of 3-5 actionable corrections — ranked by frequency and severity. All processing stays on-device unless you explicitly opt into cloud mode.

💡 Why it matters:
- No camera feed ever leaves your machine
- Works in airplane mode
- Zero marginal inference cost (Ollama on local hardware)
- Instructor-validated reference system

Open to feedback and contributions: github.com/ruminui/KiAi

#AI #MachineLearning #ComputerVision #Privacy #OpenSource #EdTech #Boxing #MerryShipmas
```

---

### 📅 Cronograma de Publicación Sugerido

| Plataforma | Cuándo | Qué |
|------------|--------|-----|
| **X (Twitter)** | 20 Dic 08:00 UTC | Thread principal + video |
| **Instagram** | 20 Dic 10:00 UTC | Carousel (video clip + screenshots) |
| **LinkedIn** | 20 Dic 12:00 UTC | Post profesional |
| **GitHub** | 20 Dic 08:00 UTC | Release tag + release notes |
| **Discord/Comunidad** | 20 Dic 14:00 UTC | Announcement con link |

---

### ✅ Checklist de Difusión (Día del Submit)

- [ ] Video renderizado final (MP4, ≤30s, 1080p)
- [ ] Video subido a plataforma de submission Merry Shipmas
- [ ] DIFUSION.docx y DIFUSION.pdf en `kiai-registro/` commiteados
- [ ] 3 posts redactados y revisados (copiar de arriba)
- [ ] Capturas de pantalla para Instagram (3-4 imágenes: camera+skeleton, coach IA panel, analysis results, mode toggle)
- [ ] Release tag en GitHub: `v0.3.1-merry-shipmas`
- [ ] Release notes con: SHA256 del exe, changelog, links
- [ ] Posts programados o listos para publicar manualmente
- [ ] Hashtags confirmados: `#MerryShipmas #AI #Boxing #OpenSource #OfflineFirst #PrivacyByDesign`
- [ ] Links funcionales: repo, video, release, STORE-LISTING.md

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