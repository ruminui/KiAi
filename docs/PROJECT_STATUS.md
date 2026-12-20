# Estado verificable del proyecto

Corte: 12 de diciembre de 2026. Este documento distingue archivos publicados de resultados de ejecución.

| Componente | Estado | Evidencia |
|---|---|---|
| Android v0.2 | Código histórico recuperado | [Fuentes](../android/v0.2-source/) |
| Motor de comparación angular | Pruebas históricas 18/18 | [Informe original](../android/v0.2-source/TEST_RESULTS.txt) |
| Android v0.5 | APK identificado; publicación y fuente pendientes de verificar | Pendiente |
| Windows v0.3 | Paquete identificado; publicación y ejecución pendientes de verificar | Pendiente |
| Datasets de referencia | Fuentes catalogadas, no integradas | [Validación](../android/v0.2-source/docs/VALIDACION.md) |
| Validación deportiva | Pendiente | Revisión por instructor y pruebas con participantes |

## Criterios para publicar una versión

- Código y versión correspondientes al instalador.
- Licencias de dependencias y recursos revisadas.
- Compilación reproducible; SHA-256 del paquete.
- Prueba en dispositivo real: cámara, permisos, seguimiento, interrupción y recuperación.
- Resultados de pruebas y limitaciones en las notas de versión.
- No incluir claves privadas, registros de usuarios ni grabaciones personales.

Una demo experimental no constituye certificación de precisión deportiva.

## Ramas detectadas en GitHub — 12/12/2026

- [Android coach v06](https://github.com/ruminui/KiAi/tree/android/coach-v06) y [dev/chatgpt-android](https://github.com/ruminui/KiAi/tree/dev/chatgpt-android): ramas existentes; contenido completo, build y APK no auditados en este frente.
- [Windows](https://github.com/ruminui/KiAi/tree/desktop/windows): su README informa importación de v0.3.1, pruebas Node/Go/DOM y compilación cruzada; resultados informados por la rama, no reproducidos en esta revisión documental. Pendiente verificar CI, firma y ejecución Windows real.

No se infiere integración en main por la existencia de una rama.
