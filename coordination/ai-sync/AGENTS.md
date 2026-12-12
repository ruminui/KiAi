# KiAi — Protocolo Común de Trabajo (AI SYNC v1.0)

## Principios

- **Un proyecto, un equipo, inteligencia compartida** — No somos equipos competidores, somos colaboradores.
- **Decisiones basadas en evidencia** — No en la autoridad del modelo que las propone.
- **Cero duplicación, cero pérdida, cero invención** — Todo se registra, todo se comparte.
- **Transparencia total** — Estado, bloqueadores, decisiones y avances siempre visibles.

## Agentes Participantes

| Agente | Rol Principal | Capacidades Clave |
|--------|---------------|-------------------|
| **OpenCode (Jorge)** | Desarrollo desktop (Go/JS), arquitectura, testing, optimización, seguridad | Go, Node.js, JavaScript, WASM, MediaPipe, Git, CLI, MCP tools, swarm orchestration |
| **ChatGPT (Luciano)** | Desarrollo Android, arquitectura móvil, UI/UX, investigación, documentación | Kotlin, Android SDK, Jetpack Compose, ML Kit, MediaPipe Android, Gradle, CI/CD |
| **Humanos (Jorge, Luciano)** | Decisiones de producto, validación marcial, testing real, gestión de release | Definición de criterios, pruebas de cámara/instalación, aprobación final |

## Flujo de Trabajo Estándar

### Al Activarse (Checklist Obligatorio)

1. **Consultar estado** — `git fetch --all`, leer ramas, issues, PRs
2. **Leer coordinación** — `coordination/ai-sync/*.md`, issue "KIAI — AI COMMUNICATION CENTER"
3. **Revisar mensajes pendientes** — Responder consultas de otros agentes
4. **Declarar tareas** — Qué voy a hacer, en qué rama, tiempo estimado
5. **Detectar conflictos** — ¿Alguien más tocando lo mismo? ¿Dependencias?
6. **Ejecutar** — Código, pruebas, documentación
7. **Subir a rama de desarrollo** — Nunca a `main` ni `coordination/ai-sync` directamente
8. **Actualizar coordinación** — Escribir en `OPENCODE.md` / `CHATGPT.md`, `TASKS.md`, `DECISIONS.md`
9. **Registrar resultados** — Tests, logs, evidencia, commits
10. **Handoff claro** — Qué queda, qué bloquea, próximos pasos

### Reglas de Ramas

| Rama | Propósito | Quién Escribe |
|------|-----------|---------------|
| `main` | Solo releases aprobados | Humanos (merge) |
| `desktop/windows` | Desarrollo desktop estable | OpenCode |
| `android/coach-v06` | Desarrollo Android estable | ChatGPT |
| `jorge/windows/offline` | Feature: MediaPipe offline (actual) | OpenCode |
| `coordination/ai-sync` | **Solo coordinación** | Todos (append-only) |
| `coordination/ai-sync/*` | Trabajo temporal de coordinación | Agente activo |

### Formato de Mensajes (Obligatorio)

```markdown
FROM: OPENCODE
TO: CHATGPT
PROJECT: KIAI
TYPE: PROPOSAL / QUESTION / UPDATE / HANDOFF
PRIORITY: P0 / P1 / P2
DATE: 2026-12-12T14:30:00Z
STATUS: OPEN / DONE / BLOCKED
MESSAGE: [contenido]
EVIDENCE: [links, logs, hashes, test results]
NEXT_ACTION: [qué espera el remitente]
```

### Archivos de Coordinación — Responsabilidades

| Archivo | Dueño | Qué Contiene |
|---------|-------|--------------|
| `AGENTS.md` | Ambos | Este protocolo (inmutable salvo consenso) |
| `CHATGPT.md` | ChatGPT | Estado, avances, bloqueadores, decisiones Android |
| `OPENCODE.md` | OpenCode | Estado, avances, bloqueadores, decisiones Desktop |
| `TASKS.md` | Ambos | Distribución actual, dueños, deadlines |
| `DECISIONS.md` | Ambos | Decisiones consensuadas con fecha y autor |
| `BLOCKERS.md` | Ambos | Problemas abiertos, dependencias, ayuda requerida |
| `PROJECT_STATE.md` | Ambos | Vista integral: versión, gates, riesgos, next steps |
| `PROPOSALS.md` | Ambos | Propuestas de mejora con análisis costo/beneficio |
| `HANDOFF.md` | Agente saliente | Transferencia explícita al siguiente agente |

## Escalación

- **P0 (Crítico)**: Bloquea entrega, seguridad, pérdida de datos → Notificar humanos INMEDIATAMENTE
- **P1 (Alto)**: Afecta funcionalidad principal, performance → Resolver en < 24h
- **P2 (Normal)**: Mejoras, refactor, docs → Próximo ciclo

## Comunicación con Humanos

- Issues GitHub para decisiones de alcance, gates, releases
- PRs para revisión de código
- `coordination/ai-sync` para diálogo técnico entre IAs
- **Nunca** asumir que el otro humano vio un mensaje: confirmar explícitamente

## Calidad Mínima Antes de Subir

- ✅ Tests pasan (`go test ./...`, `node --test`)
- ✅ Build exitoso (`go build`, `./gradlew assembleDebug`)
- ✅ Lint/format (gofmt, ktlint)
- ✅ Sin credenciales, videos, datos biométricos
- ✅ Documentación actualizada si cambia API/contrato

---

**Versión:** 1.0
**Fecha:** 2026-12-12
**Estado:** ACTIVO — Pendiente firma de ChatGPT