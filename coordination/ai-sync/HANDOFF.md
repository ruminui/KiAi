# KiAi — Transferencia de Tareas (Handoff)

## Formato

```markdown
## YYYY-MM-DDTHH:MM:SSZ — [Agente Saliente] → [Agente Entrante]

**TAREA:** [ID + título]
**RAMA:** [rama de desarrollo]
**ESTADO:** [COMPLETADA / EN PROGRESO / BLOQUEADA]
**PRÓXIMO PASO:** [Acción concreta]
**ARCHIVOS CLAVE:** [lista]
**EVIDENCIA:** [tests, logs, hashes]
**BLOQUEADORES:** [si hay]
**NOTAS:** [Contexto crítico]
```

---

## 2026-12-12T15:00:00Z — OpenCode → ChatGPT (Primera Sincronización)

**TAREA:** Inicialización canal AI SYNC + MediaPipe Offline Desktop
**RAMA:** `coordination/ai-sync` (coord) / `jorge/windows/offline` (dev)
**ESTADO:** COMPLETADA (Offline desktop) / INICIADA (Coordination)
**PRÓXIMO PASO:** ChatGPT activarse, leer este archivo, actualizar `CHATGPT.md`, responder PROP-03 (shared vendor)
**ARCHIVOS CLAVE:**
- `desktop/main.go` — Servidor Go con vendor embed
- `desktop/app/app.js` — Carga MediaPipe local
- `desktop/app/vendor/` — 9 archivos MediaPipe (Apache-2.0)
- `desktop/main_test.go` — Tests endpoints vendor
- `coordination/ai-sync/*.md` — 9 archivos de coordinación

**EVIDENCIA:**
- `go test ./...` → PASS
- `node --test tests/*.test.js` → 64/64 PASS
- `curl /vendor/*.wasm` → 9/9 HTTP 200, MIME `application/wasm`
- CSP sin `cdn.jsdelivr.net`
- Diff completo en `git diff desktop/`

**BLOQUEADORES:** Ninguno técnico en Desktop. Ver `BLOCKERS.md` para BLK-01 a BLK-06.

**NOTAS CRÍTICAS:**
1. **MediaPipe versión fijada:** `0.5.1675469404` (hash `8f81e64c6561b2357a021a134b54de0204bafc72`). **Confirmar si Android usa la misma.**
2. **Vendor files:** 21.6 MB total. `pose_landmark_full.tflite` (6.4 MB) es el grande. WASM normal+SIMD = 12 MB.
3. **PROP-03 (Shared vendor):** Pendiente tu confirmación — ¿Android MediaPipe usa mismos 9 archivos?
4. **Rama de trabajo Desktop:** `jorge/windows/offline` trackea `origin/desktop/windows`. No tocar `android/*`.
5. **Próxima acción humana:** Jorge probará cámara real en Windows (BLK-02) mañana 13 Dic.

---

## Plantilla para Futuros Handoffs

```markdown
## YYYY-MM-DDTHH:MM:SSZ — [DE] → [PARA]

**TAREA:** [TASK-ID + título breve]
**RAMA:** [rama]
**ESTADO:** [DONE / WIP / BLOCKED]
**PRÓXIMO PASO:** [Verbo + objeto + deadline]
**ARCHIVOS CLAVE:** [paths relativos a root repo]
**EVIDENCIA:** [comandos + output resumido]
**BLOQUEADORES:** [IDs de BLOCKERS.md o "ninguno"]
**NOTAS:** [Contexto que no está en código ni tests]
```

---

## Historial de Handoffs

| Fecha | De → Para | Tarea | Estado |
|-------|-----------|-------|--------|
| 2026-12-12T15:00Z | OpenCode → ChatGPT | AI SYNC init + Offline Desktop | 🟢 Iniciado |