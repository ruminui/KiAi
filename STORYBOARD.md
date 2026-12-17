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

- [ ] Video recorded (≤30s, MP4, 1080p)
- [ ] Video uploaded to submission platform
- [ ] Repository public: `ruminui/KiAi` (main + agentverse branch)
- [ ] License: Apache-2.0 with `LICENSE`, `NOTICE`, `CHECKLIST-PI.md`
- [ ] README: Badges, donation buttons, setup instructions
- [ ] Desktop: `KiAi.exe` builds, runs, camera works
- [ ] Tests: 73 passing (64 engine/motion + 9 Coach IA)
- [ ] Coach IA: Ollama default + Nebius optional toggle
- [ ] NEBIUS_API_KEY: server-only, never in repo/frontend
- [ ] COSTOS.md v2: team-level metrics updated
- [ ] ESTADO-PROYECTO.md + SUGERENCIAS.md: current session logged
- [ ] STORE-LISTING.md: Boxing MVP ready for 3 stores
- [ ] Agentverse branch: `agentverse` pushed (commit `0114ed8`)
- [ ] Private repo: `DJ-Scihacker/kiai-registro` with onboarding docs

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