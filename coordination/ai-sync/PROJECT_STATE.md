# KiAi — Estado Integral del Proyecto (Hackathon 2026)

**Última actualización:** 2026-12-12T15:00:00Z
**Versión candidata:** v0.3.1-desktop-offline
**Commit base:** `a2f739a` (origin/desktop/windows)

---

## Resumen Ejecutivo

| Métrica | Valor |
|---------|-------|
| **Plataformas** | Windows Desktop (Go/JS), Android (Kotlin/Compose) |
| **Gates completados (evidencia bilateral)** | 0/10 |
| **Gates con evidencia local (Desktop)** | 5/10 (G02, G04, G05, G06, G07) |
| **Gates bloqueados** | G01, G03, G08, G09, G10 |
| **Riesgo global** | 🟡 MEDIO — Offline resuelto; faltan validaciones humanas y Android |

---

## Por Plataforma

### Desktop (Windows x64)

| Componente | Estado | Detalle |
|------------|--------|---------|
| **Servidor Go** | ✅ | `main.go` embebe assets, sirve `/vendor/`, CSP seguro, timeouts OK |
| **App Web (JS)** | ✅ | `app.js` carga MediaPipe local, `engine.js`/`motion.js` sin cambios |
| **MediaPipe** | ✅ | v0.5.1675469404, modelComplexity=1, full.tflite, WASM normal+SIMD (21.6 MB) |
| **Tests Unitarios** | ✅ | 66/66 PASS (Go + Node) |
| **Tests Integración** | ✅ | 9/9 endpoints `/vendor/` HTTP 200; MIME WASM correcto |
| **Build Windows** | 🔄 | Cross-compile OK local; CI GitHub Actions pendiente |
| **Cámara Real** | ⏳ | Pendiente prueba en Windows 10/11 físico |
| **Instalador** | ⏳ | EXE portable + Instalar.exe (sin firmar) |
| **Licencias** | ✅ | Apache-2.0 documentado |

### Android

| Componente | Estado | Detalle |
|------------|--------|---------|
| **App (Kotlin/Compose)** | ⏳ | Rama `android/coach-v06` — estado desconocido |
| **MediaPipe Android** | ⏳ | ¿Offline? ¿Versión? |
| **CameraX / Permisos** | ⏳ | |
| **Tests** | ⏳ | |
| **Build APK/AAB** | ⏳ | |
| **Firma** | ⏳ | |

---

## Gates de Aceptación (Tracking)

| Gate | Desktop | Android | Evidencia Mínima Faltante |
|------|---------|---------|---------------------------|
| **G01 Instalación** | 🔄 Build OK, EXE generado | ⏳ | SHA256, video instalación Win+Android, firma válida |
| **G02 Enseñanza** | ✅ 6 ejercicios + guías | ⏳ | Fichas autorizadas por instructor (5 + 1 libre) |
| **G03 Visión** | ⏳ Offline listo | ⏳ | Cámara real, permisos, oclusión, reanudación (ambas) |
| **G04 Corrección** | ✅ Estático + dinámico | ⏳ | Feedback voz+visual validado, casos diferencia deliberada |
| **G05 Ciclos** | ✅ Sintético 10/10, 0/5 | ⏳ | 10 ciclos válidos + 5 interrumpidos por plataforma |
| **G06 Progreso** | ✅ Historial + export/import | ⏳ | Ida/vuelta JSON por plataforma |
| **G07 Offline/Privacidad** | ✅ Implementado | ⏳ | Modo avión, sin red, permisos mínimos (ambas) |
| **G08 Validación** | ⏳ | ⏳ | 3 usuarios × 60 casos, ≥90% concordancia, 3/3 flujo sin ayuda |
| **G09 Calidad** | 🔄 CI pendiente | ⏳ | CI verde SHA candidato, E2E 15min sin crash, sin P0/P1 |
| **G10 Entrega** | ⏳ | ⏳ | Release única, APK+EXE, hashes, README, licencias, demo 90s |

**Leyenda:** ✅ Verificado local | 🔄 En progreso | ⏳ Pendiente | ❌ Falló

---

## Riesgos Identificados

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| CI Windows falla (Go version, WASM) | 🟡 Media | Alto (G01, G09) | Verificar workflow YA; fixear Go 1.23 + cache |
| Cámara Windows no detecta / permisos | 🟡 Media | Crítico (G03) | Probar en 2+ máquinas; documentar troubleshooting |
| Android offline no listo a tiempo | 🟠 Alta | Crítico (G07) | ChatGPT priorizar T06; sync diario |
| Instructor no disponible para G02/G08 | 🟠 Alta | Bloqueante | Buscar backup; usar videos autorizados si permite criterio |
| Tamaño vendor (21MB) afecta instalador | 🟢 Baja | Medio | Quantization INT8 (B01) post-hackathon |

---

## Próximos 7 Días (Críticos)

| Día | Objetivo | Responsable |
|-----|----------|-------------|
| **12 Dic** | ✅ Offline desktop done; coordination branch init | OpenCode |
| **13 Dic** | Build CI verde; cámara real Windows; Android offline start | OpenCode + Jorge + ChatGPT |
| **14 Dic** | Instalador firmado; Android offline done; merge desktop/windows | OpenCode + ChatGPT |
| **15 Dic** | Validación instructor (G02, G04, G08); pruebas G03, G05, G06 | Jorge + Luciano |
| **16 Dic** | Release candidate + demo 90s + docs finales | Ambos humanos |
| **17 Dic** | Buffer / contingencia | — |
| **18 Dic** | **ENTREGA HACKATHON** | — |

---

## Métricas Técnicas (Desktop)

| Métrica | Valor | Objetivo |
|---------|-------|----------|
| Binario EXE (estimado) | ~15-20 MB | < 50 MB |
| Vendor total | 21.6 MB | — |
| WASM normal | 6.0 MB | — |
| WASM SIMD | 6.1 MB | — |
| Modelo full.tflite | 6.4 MB | — |
| Init MediaPipe (local) | ~500-1500 ms | < 3 s |
| Inferencia/frame | ~15-30 ms | < 33 ms (30 FPS) |
| Memoria JS heap | ~50-80 MB | < 200 MB |
| Tests unitarios | 66/66 PASS | 100% |
| Cobertura (crítica) | ~85% | > 80% |

---

## Notas para Próxima Sincronización

- ChatGPT debe reportar estado Android en `CHATGPT.md` al activarse
- Revisar si `android/coach-v06` usa misma versión MediaPipe (0.5.1675469404)
- Confirmar con Luciano: instructor disponible semana del 15 Dic
- Verificar GitHub Actions `desktop.yml` — si falla, fixear antes del 13 Dic