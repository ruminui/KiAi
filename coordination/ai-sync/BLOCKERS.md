# KiAi — Bloqueadores y Dependencias

## Formato

| ID | Bloqueador | Afecta a | Dueño | Prioridad | Estado | Acción Requerida | Fecha |
|----|------------|----------|-------|-----------|--------|------------------|-------|

---

## Bloqueadores Actuales

| ID | Bloqueador | Afecta a | Dueño | Prioridad | Estado | Acción Requerida | Fecha |
|----|------------|----------|-------|-----------|--------|------------------|-------|
| BLK-01 | **Build Windows CI no verificado** | G01, G09 | OpenCode | P1 | 🔄 EN PROGRESO | Verificar `.github/workflows/desktop.yml` pase en GitHub Actions; confirmar artefacto EXE | 2026-12-12 |
| BLK-02 | **Prueba cámara real en Windows** | G03, G04, G07 | Jorge (humano) | P0 | ⏳ PENDIENTE | Ejecutar `KiAi.exe` en Windows 10/11 real; probar webcam, permisos, inferencia offline | 2026-12-13 |
| BLK-03 | **Instalador EXE no firmado** | G01 (firma) | OpenCode | P1 | ⏳ PENDIENTE | Generar certificado o documentar instalación sin firma comercial | 2026-12-14 |
| BLK-04 | **Android MediaPipe offline no implementado** | G07 (Android) | ChatGPT | P0 | ⏳ PENDIENTE | ChatGPT debe implementar vendor embed equivalente en `android/coach-v06` | 2026-12-14 |
| BLK-05 | **Validación con instructor (G02, G04, G08)** | Gates críticos | Luciano/Jorge | P0 | ⏳ PENDIENTE | Conseguir 3 adultos, 60 casos, fichas autorizadas; documentar consentimiento | 2026-12-15 |
| BLK-06 | **Duplicación vendor Desktop+Android (12MB+)** | Tamaño repo, mantenimiento | Ambos | P2 | 💡 PROPUESTA | Evaluar shared vendor (ver PROPOSALS.md) | 2026-12-12 |

---

## Dependencias Técnicas

| Desde | Hacia | Tipo | Descripción |
|-------|-------|------|-------------|
| `desktop/vendor/` | `android/vendor/` | Compartir | Mismo modelo MediaPipe → un solo origen |
| `go test` CI | `go build` CI | Orden | Tests deben pasar antes de build |
| `MediaPipe init` | `Camera start` | Runtime | App.js espera `model()` antes de `start()` |
| `CSP header` | `vendor/*.wasm` | Seguridad | MIME `application/wasm` requerido para CSP `worker-src` |

---

## Resueltos (Histórico)

| ID | Bloqueador | Resolución | Fecha |
|----|------------|------------|-------|
| ~~BLK-00~~ | MediaPipe requiere CDN | Vendor embed completo en `desktop/app/vendor/` | 2026-12-12 |
| ~~BLK-00~~ | CSP bloquea WASM local | CSP actualizado: `worker-src 'self' blob:` + MIME correcto | 2026-12-12 |
| ~~BLK-00~~ | WriteTimeout 10s insuficiente | Aumentado a 30s en `main.go` | 2026-12-12 |

---

## Escalación

- **P0 sin dueño asignado** → Notificar a **Jorge + Luciano** inmediatamente (Slack/Email)
- **Bloqueador > 48h sin avance** → Reunión de sincronización obligatoria
- **Bloqueador técnico sin solución** → Abrir Issue GitHub con label `blocker` + asignar a humano correspondiente