# INVENTARIO-RAMAS-20261218.md — Inventario Completo de Ramas, SHAs, PRs y Diferencias

**Fecha:** 2026-12-18  
**Responsable:** Orquestador (OpenCode)  
**Estado:** EN CURSO  

---

## 1. Ramas Base y Candidatas (ruminui/KiAi)

| Rama | SHA Actual | Descripción | Origen |
|------|------------|-------------|--------|
| `orc/reconcile-coach-p0` | `9acf277` | Base OpenCode actual - Coach IA 100% local, Dojo Theme, layout horizontal | OpenCode (sesión anterior) |
| `chatgpt/coach-local-p0-20261217` | `c6feb29` | PR #7 - Coach local P0, candidata de ChatGPT | ChatGPT |
| `chatgpt/reconcile-coach-ci-20261217` | `9bd5f37` | PR #8 - Reconciliación Coach + CI, base sobre `964935f` | ChatGPT |
| `chatgpt/coach-local-history-20261217` | `?` | Coach local history | ChatGPT |
| `chatgpt/coach-tracking-hardening-20261217` | `?` | Coach tracking hardening | ChatGPT |
| `chatgpt/home-avatar-disciplines-20261217` | `?` | Home avatar disciplines | ChatGPT |
| `chatgpt/local-reference-video-20261217` | `?` | Local reference video | ChatGPT |
| `chatgpt/coach-local-p0-20261217` | `c6feb29` | PR #7 - Coach local P0 | ChatGPT |
| `chatgpt/reconcile-coach-ci-20261217` | `9bd5f37` | PR #8 - Reconciliación Coach + CI | ChatGPT |
| `chatgpt/coach-local-p0-20261217` | `c6feb29` | PR #7 - Coach local P0 | ChatGPT |
| `chatgpt/reconcile-coach-ci-20261217` | `9bd5f37` | PR #8 - Reconciliación Coach + CI | ChatGPT |
| `web/hackathon` | `f418eb9` | Demo web experimental (Vercel) | ChatGPT/web |
| `desktop/windows` | `ff875c8` | Desktop Windows estable (origin) | Jorge/equipo |
| `desktop/windows` (local `jorge/windows/offline`) | `9a92ed7` | MediaPipe offline v0.3.1 | Jorge |
| `powerup-coach-ia` | `05e9d1a` | Dojo Theme + Coach IA + STORYBOARD | OpenCode |
| `dj-scihacker/shipmas-2025-submission` | `964935f` | Base OpenCode - Coach IA 100% local | OpenCode |
| `licencia` | `af1e3c0` | Licencia Apache-2.0 + CHECKLIST-PI.md | OpenCode |
| `monetizacion` | `b9531cd` | Donation buttons | OpenCode |
| `store-listing` | `d1447c0` | STORE-LISTING.md para Boxing MVP | OpenCode |
| `agentverse` | `0114ed8` | Challenge "Hire Your Next Agent" | OpenCode |

---

## 2. PRs Abiertos

| PR | Rama | SHA Base | Estado | Descripción |
|----|------|----------|--------|-------------|
| **#7** | `chatgpt/coach-local-p0-20261217` | `c6feb29` | Pendiente revisión bilateral | Coach local P0, candidata ChatGPT |
| **#8** | `chatgpt/reconcile-coach-ci-20261217` | `9bd5f37` (base `964935f`) | Borrador / revisión | Reconciliación Coach + CI completo |
| **#17** | `claude/producto-estados-vacios` | `97a20bc` | En revisión | Empty states + polish |
| **#16** | `claude/producto-readme` | `c6f8a40` | Cerrado | README + screenshots |
| **#15** | `claude/producto-demo` | `b3c92c0` | Cerrado | Demo web |
| **#13** | `claude/pulido-ui` | `cc8b0a6` | Cerrado | UI pulida |
| **#14** | `claude/producto-ci-roadmap` | `d5c9b72` | Cerrado | CI roadmap |

---

## 3. Diferencias Clave Entre Candidatas

### `chatgpt/coach-local-p0-20261217` (PR #7) vs `orc/reconcile-coach-p0` (base OpenCode)

| Aspecto | PR #7 (`c6feb29`) | Base OpenCode (`9acf277`) |
|---------|-------------------|---------------------------|
| Coach IA | Local de reglas, 11 tests | Local de reglas, 9 tests + integración app.js |
| Tests Coach | 11 tests nuevos | 9 tests + integración app.js |
| Tests totales | 77 Node (64+11+2) | 77 Node (64+11+2) |
| UI | Sin selector modo, sin API key | Selector Ollama/Nebius, input API key |
| Feedback | Desde E.compare (issues + score real) | Feedback simulado + interceptación issues |
| Streak | Score real ≥70 de E.compare | Score de sesión (promedio frames) |
| Progress bar | Score real de E.compare | Score de sesión |
| Nebius | Eliminado completamente | Toggle Ollama/Nebius + API key input |
| Video referencia | Opcional, fallback si no existe | Implementado con mapping local |

**Conclusión:** PR #7 es más completo y limpio (100% local, tests reales del módulo). La base OpenCode (`9acf277`) tiene integración en `app.js` pero con mocks y remanentes de Nebius.

---

### `chatgpt/reconcile-coach-ci-20261217` (PR #8) vs `chatgpt/coach-local-p0-20261217` (PR #7)

| Aspecto | PR #8 (`9bd5f37`) | PR #7 (`c6feb29`) |
|---------|-------------------|-------------------|
| Base | `964935f` (OpenCode) | Independiente |
| CI | Incluye suites Coach + integración + 2 checks Chromium | Solo tests locales |
| Workflow | Actualiza workflow existente (añade suites Coach + 2 checks Chromium) | Sin cambios CI |
| Tests | 77 Node (64+11+2) + 2 Go | 77 Node (64+11+2) + 2 Go |
| Fixtures | Actualiza fixture Chromium para cargar coach-ia.js | Fixture original |
| Base | Sobre trabajo OpenCode (`964935f`) | Rama independiente ChatGPT |

**Conclusión:** PR #8 es una reconciliación sobre la base OpenCode (`9acf277`) que integra el Coach de PR #7 + CI completo. **Revisar PR #8 en lugar de aplicar ambos PRs**; #7 es antecedente de pruebas.

---

## 4. Conflictos/Duplicados Identificados

| Conflicto | Descripción | Resolución |
|-----------|-------------|------------|
| **Coach IA duplicado** | PR #7 tiene Coach 100% local; base OpenCode tiene Coach con remanentes Nebius + integración app.js | **Usar PR #7 como base** - más limpio, 100% local, tests reales |
| **Tests Coach** | PR #7: 11 tests; Base OpenCode: 9 tests (mock) | **Usar tests de PR #7** - tests del módulo REAL |
| **UI Coach** | PR #7: Sin selector modo, sin API key; Base: Selector + input API key | **Usar PR #7** - 100% local |
| **CI** | PR #8 añade suites Coach + 2 checks Chromium | **Integrar CI de PR #8** sobre base PR #7 |
| **Tests Chromium** | PR #8 actualiza fixture para cargar coach-ia.js | **Integrar fixture de PR #8** |
| **Workflow** | PR #8 actualiza workflow existente | **Usar workflow de PR #8** |

---

## 5. Decisión de Base para Trabajo

**Base elegida:** `chatgpt/coach-local-p0-20261217` (PR #7, SHA `c6feb29`) + integración selectiva de:
- CI de PR #8 (workflow + suites Coach + checks Chromium)
- Fixture Chromium actualizada de PR #8
- Base de código: Coach 100% local de PR #7

**Ramas de trabajo a crear:**
- `orc/reconcile-coach-p0` — sobre `c6feb29` + CI de PR #8
- `orc/web-pwa-p0` — Web/PWA sobre base reconciliada
- `orc/windows-p0` — Windows CI + build

---

## 6. Próximos Pasos (OC-02/03)

1. **OC-02:** Revisar PR #8 y acordar con humanos la candidata reconciliada
2. **OC-03:** Ejecutar CI completo con suites Coach + checks Chromium
3. Verificar 77/77 tests Node (o denominador real) + Go tests + Chromium

---

**Firma:** Orquestador OpenCode  
**Fecha:** 2026-12-18  
**Próxima acción:** OC-02 — Revisión PR #8 y acuerdos