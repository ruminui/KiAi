# Roadmap de pulido para el jurado

Lista priorizada de lo que más suma a KiAi frente a un jurado. Se trabaja sobre `main`, donde vive la app web del motor v0.2 (`android/v0.2-source/web`). Las ramas `android/coach-v06`, `desktop/windows`, `integration/kiai-1.0` y `web/hackathon` tienen avances grandes (coach v0.6, cliente Go para Windows) que se integran por separado, con sus propias pruebas.

## Prioridad 1: que se entienda y funcione en 90 segundos

| # | Mejora | Por qué suma | Estado |
|---|---|---|---|
| 1 | Pruebas automáticas en cada PR (GitHub Actions) | Evidencia de calidad visible en el repo | Hecho (#14) |
| 2 | Referencia de ejemplo incluida | La demo funciona sin grabar primero una referencia | Hecho (#15) |
| 3 | Guía de primeros pasos en la pantalla (3 pasos) | El jurado entiende el flujo sin explicación | Hecho (#15) |
| 4 | Mensajes claros cuando falla la cámara (permiso, sin cámara, en uso) | Robustez en vivo, sin errores técnicos crudos | Hecho (#15) |
| 5 | README con inicio rápido, capturas y cómo probar | Primera impresión del repositorio | Hecho (#16) |

## Prioridad 2: confianza y terminación

| # | Mejora | Por qué suma |
|---|---|---|
| 6 | Resumen al terminar la práctica (similitud media y articulación a trabajar) — hecho (#15) | Cierra el ciclo de práctica con un resultado |
| 7 | Más pruebas del motor (importación, referencia de ejemplo, errores) | Robustez demostrable |
| 8 | Estados vacíos con acción sugerida (historial, biblioteca) — hecho (#17) | Producto terminado, no prototipo |
| 9 | Auditoría de accesibilidad (contraste, foco, lector de pantalla) | Inclusión y calidad |

## Prioridad 3: plataformas

| # | Mejora | Nota |
|---|---|---|
| 10 | Integrar coach v0.6 de `android/coach-v06` en `main` | Requiere revisar conflictos y pruebas propias |
| 11 | Publicar APK y ejecutable Windows verificados en Releases | Sigue `docs/RELEASE_CHECKLIST.md` |
| 12 | Versión web publicada (GitHub Pages) para probar desde el navegador | La cámara requiere HTTPS: Pages lo da |
