# Organización y coordinación

| Ruta | Propósito |
|---|---|
| `android/` | Desarrollo, compilación y documentación Android. |
| `desktop/` | Desarrollo, compilación y documentación Windows. |
| `docs/` | Estado, presentación y documentación transversal. |
| `CONTRIBUTING.md` | Reglas de contribución y revisión. |
| `README.md` | Entrada pública al proyecto. |
| GitHub Releases | Instaladores aprobados y notas de versión, cuando estén disponibles. |

## División de trabajo

- Android: cambios dentro de `android/`.
- Windows: cambios dentro de `desktop/`.
- Presentación: README principal y documentación transversal.
- Mantener versiones históricas identificadas. No sustituirlas con código de otra versión.
- Preferir ramas `android/...`, `desktop/...` y `docs/...` para cambios nuevos; integrar mediante revisión sin sobrescribir trabajo paralelo.
- No añadir material de otros proyectos ni datos privados.

## Plantillas y presentación

- `.github/ISSUE_TEMPLATE/`: errores y mejoras.
- `.github/PULL_REQUEST_TEMPLATE.md`: revisión con evidencia.
- `docs/branding/`: portada vectorial e identidad provisional.
- `SECURITY.md`, `docs/PRIVACY.md`: seguridad y privacidad.
- `CHANGELOG.md`, `docs/RELEASE_CHECKLIST.md`: historial y criterios de publicación.
