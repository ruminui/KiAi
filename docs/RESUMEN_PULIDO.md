# Resumen del pulido de producto

Trabajo hecho sobre `main` (app web del motor v0.2, `android/v0.2-source/web`). Plan completo y prioridades en [ROADMAP_PULIDO.md](ROADMAP_PULIDO.md).

## Pull requests

| PR | Qué cambia |
|---|---|
| [#14](https://github.com/ruminui/KiAi/pull/14) | GitHub Actions corre las pruebas del motor web en cada PR y en `main`. Roadmap priorizado. |
| [#15](https://github.com/ruminui/KiAi/pull/15) | Referencia de ejemplo incluida, guía de 3 pasos, mensajes de error de cámara accionables y resumen con la articulación a trabajar. |
| [#16](https://github.com/ruminui/KiAi/pull/16) | README con «Probalo en un minuto», capturas actuales y badge de pruebas. |
| [#17](https://github.com/ruminui/KiAi/pull/17) | Estados vacíos con acción sugerida y este resumen. |

## Pruebas

- `node --test tests/*.test.mjs`: 22/22 (18 previas y 4 nuevas en `tests/demo.test.mjs`).
- CI en verde en cada PR.
- Prueba manual en navegador local: carga del ejemplo, estados vacíos y consola sin errores. No se probó la cámara real ni el APK.

## Pendiente

- Auditoría de accesibilidad completa (contraste, orden de foco, lector de pantalla).
- Integrar en `main` el coach v0.6 (`android/coach-v06`) y el cliente Windows (`desktop/windows`). Son cambios grandes con sus propias pruebas: conviene hacerlo en PR separados.
- Publicar la web en GitHub Pages (la cámara necesita HTTPS) para que el jurado la pruebe sin instalar nada.
- Publicar APK y ejecutable verificados en Releases según `docs/RELEASE_CHECKLIST.md`.
