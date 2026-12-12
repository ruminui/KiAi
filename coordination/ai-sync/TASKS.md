# KiAi — Distribución de Tareas (Hackathon 2026)

## Convención

- **P0** = Crítico para entrega (bloquea gate)
- **P1** = Importante (mejora gate, reduce riesgo)
- **P2** = Deseable (calidad, optimización)

---

## Sprint Actual: MediaPipe Offline + Validación Gates

| ID | Tarea | Plataforma | Dueño | Prioridad | Rama | Estado | Deadline |
|----|-------|------------|-------|-----------|------|--------|----------|
| T01 | MediaPipe offline (vendor embed) | Desktop | OpenCode | P0 | `jorge/windows/offline` | ✅ DONE | 2026-12-12 |
| T02 | Tests unitarios vendor endpoints | Desktop | OpenCode | P0 | `jorge/windows/offline` | ✅ DONE | 2026-12-12 |
| T03 | Build Windows CI (GitHub Actions) | Desktop | OpenCode | P1 | `desktop/windows` | 🔄 EN PROGRESO | 2026-12-13 |
| T04 | Prueba cámara real + inferencia offline | Desktop | Jorge (humano) | P0 | Local | ⏳ PENDIENTE | 2026-12-13 |
| T05 | Instalador EXE firmado / portable | Desktop | OpenCode | P1 | `desktop/windows` | ⏳ PENDIENTE | 2026-12-14 |
| T06 | MediaPipe offline Android | Android | ChatGPT | P0 | `android/coach-v06` | ⏳ PENDIENTE | 2026-12-14 |
| T07 | Validación G01 (Instalación) | Ambos | Humanos | P0 | — | ⏳ PENDIENTE | 2026-12-15 |
| T08 | Validación G03 (Visión/Cámara) | Ambos | Humanos | P0 | — | ⏳ PENDIENTE | 2026-12-15 |
| T09 | Validación G07 (Offline/Privacidad) | Ambos | Humanos | P0 | — | ⏳ PENDIENTE | 2026-12-15 |
| T10 | Release candidate (APK + EXE + hashes) | Ambos | Humanos | P0 | `main` (tag) | ⏳ PENDIENTE | 2026-12-16 |

---

## Backlog Priorizado (Post-Offline)

| ID | Tarea | Plataforma | Dueño | Prioridad | Comentario |
|----|-------|------------|-------|-----------|------------|
| B01 | Quantization modelo (INT8) | Desktop | OpenCode | P2 | Reducir 6.4MB → ~1.6MB |
| B02 | Lazy-load WASM (SIMD/normal) | Desktop | OpenCode | P2 | Detectar soporte runtime |
| B03 | Shared vendor Desktop+Android | Ambos | Ambos | P1 | Evitar duplicación 6MB+ |
| B04 | Benchmarks inferencia (FPS, latencia) | Desktop | OpenCode | P2 | Documentar en README |
| B05 | Accesibilidad (TalkBack, contraste) | Android | ChatGPT | P1 | Gate G08 usabilidad |
| B06 | Export/import historial JSON robusto | Ambos | Ambos | P2 | Ya implementado desktop |
| B07 | Documentación usuario final (GUIA.md) | Ambos | Humanos | P1 | Requerido para hackathon |

---

## Gates de Aceptación (DELIVERY_CRITERIA.md) — Tracking

| Gate | Criterio | Desktop | Android | Evidencia Requerida |
|------|----------|---------|---------|---------------------|
| G01 | Instalación EXE/APK | ⏳ | ⏳ | SHA256, pasos, video instalación |
| G02 | Enseñanza 6 ejercicios | ✅ (local) | ⏳ | Fichas autorizadas por instructor |
| G03 | Visión/Cámara real | ⏳ | ⏳ | Permisos, oclusión, reanudación |
| G04 | Corrección (estático + dinámico) | ✅ (local) | ⏳ | Feedback voz + visual validado |
| G05 | Ciclos (10 válidos, 0/5 interrumpidos) | ✅ (sintético) | ⏳ | Conteo preciso |
| G06 | Progreso/Historial persistente | ✅ (local) | ⏳ | Ida/vuelta export/import |
| G07 | Offline + Privacidad | ✅ (implementado) | ⏳ | Modo avión, sin red |
| G08 | Validación 3 usuarios × 60 casos | ⏳ | ⏳ | >=90% concordancia instructor |
| G09 | CI verde + E2E 15min sin crash | 🔄 CI | ⏳ | Logs, artefactos |
| G10 | Release única + docs + demo 90s | ⏳ | ⏳ | Tag, hashes, README, licencias |

**Leyenda:** ✅ = Verificado localmente | 🔄 = En progreso | ⏳ = Pendiente | ❌ = Falló

---

## Dependencias Críticas

| Desde | Hacia | Tipo | Riesgo |
|-------|-------|------|--------|
| T03 (Build CI) | T05 (Instalador) | Bloqueante | Sin CI no hay artefacto confiable |
| T04 (Cámara real) | G03, G04, G07 | Bloqueante | Sin cámara no hay gates de visión |
| T06 (Android offline) | G07 (Android) | Bloqueante | Paridad Desktop/Android |
| B03 (Shared vendor) | T01, T06 | Optimización | Duplicación 12MB+ en repo |

---

## Notas de Coordinación

- **OpenCode** lidera Desktop (Go/JS/WASM)
- **ChatGPT** lidera Android (Kotlin/Compose/MediaPipe Android)
- **Humanos** deciden: alcance, validación marcial, release, instructor
- **Sin merge a main sin aprobación de ambos humanos**
- **Commits atómicos, tests incluidos, mensajes convencionales**