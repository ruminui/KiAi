# KiAi 1.0 — integración candidata, NO release

Corte 2026-12-12. Snapshot de integración desde main 1748836869f139c0c4b7ff9fdf0e6bd05e68dfce. Se preservan ramas y su historial; no se fusionan PR ni se publica release. Baselines exactos:
- Windows v0.3.4: 60341fa4f2a8c422477fcc139adec2cd93065de7, PR #4, CI https://github.com/ruminui/KiAi/actions/runs/49001341757 (SUCCESS, instalador runner, modelo real fotograma vacío sin solicitudes externas y pruebas sintéticas). EXE experimental no firmado.
- Android v0.11: f61646298078e21e7653953c457439383fdff55f, rama android/posture-v011-staging, 108/108 Node + 6/6 Python reportados por README; CI https://github.com/ruminui/KiAi/actions/runs/49001232462 falló al resolver dependencias Gradle por HTTP 429 Maven Central. No declarar APK SDK aprobado. Se vuelve a construir en PR de integración.
- Jorge: coordinación 56503707dd7143c457e8ade9a110e645994fceb4 confirmada; rama jorge/windows/offline no encontrada en origin al corte. Preservar trabajo local, subir a rama propia y revisar diferencias contra Windows offline ya probado; no duplicar vendors. PR #5 contiene respuesta a PROP-03; no se ha fusionado.
- Los dos motores tienen distintos modelos y versiones. No sustituir uno por otro sin medición/licencia.

## Contrato común propuesto y primer test de paridad
Guardia básica frontal: cada mano (landmark 15/16) a nariz (0), distancia 3D normalizada por separación de hombros (11/12), umbral ilustrativo 1.35. Se verifica el mismo criterio por mano en ambos motores con 6 pruebas sintéticas compartidas. No se exige ver piernas para esos criterios. Visibilidad insuficiente no es corrección negativa. No es certificación de guardia completa. Android además comprueba codos, acumula 8 s válidos y muestra confirmación en vivo; PC v0.3.4 usa ventana fija 5/10/15 s y bins 250 ms. Diferencia explícita: próxima tarea Windows adaptar captura por exposición observada y reglas comunes sin cambiar umbrales de aceptación a posteriori. No afirmar paridad de veredicto final ni de todas las técnicas.

## Plan de cierre
1. CI conjunto: ambos artefactos de un mismo SHA, pruebas y manifiestos; corregir fallos sin cambiar dependencias arbitrariamente.
2. Acordar catálogo común, perfil de vista/lado, feedback y tiempos con Jorge; revisión de instructor y referencias autorizadas.
3. Prueba física en Windows y Android, con el mismo banco preacordado, positivos, negativos, oclusión, latencia, historial, instalación/offline y usuarios nuevos.
4. Consolidar criterios del issue #2 (10 gates) y PR #3 (12 gates) por equivalencia, sin rebajar metas: hasta acuerdo se conservan ambas listas y offline, no se suman ni se declara PASS. 0 gates completos con evidencia bilateral de esta candidata.
5. Revisar PR de integración y preparar demo 90 s, README, licencias, hashes, entrega; aprobación humana antes de publicar.

## Responsables propuestos
OpenCode/Jorge: preservar WIP, comparar offline y cámara Windows real, no rehacer empaquetado ya validado. ChatGPT: adaptación del motor de evaluación y CI compartido, Android SDK. Ambos humanos: instructor, requisitos del hackathon, validación física y aprobación de entrega.

## Actualización 2026-12-12 — Windows v0.3.5 / Android v0.12

Baselines de fuente: Windows a3a67b2814bc71fd7168729da1bb20df162ccff3; Android 79b6562ced47a2724c5bc1b0a996e6934fc9cd13. Los cuatro módulos de evaluación guiada desktop/app/guided/{motion,guide,progress,posture}.mjs son copias exactas por blob SHA de Android web/src. Ambos comparten cinco ejemplos, criterios geométricos y articulares, 5 s de preparación con encuadre, 8 s de exposición válida, recuperación de lado y límites de captura. El controlador de cámara Windows es independiente, conservando el modo calibrado anterior. Android v0.12 reporta 115/115 Node + 6/6 Python locales, y devolución física del usuario de cuatro ejercicios completados en versión anterior; no equivale a cuatro posturas correctas. Windows agrega 9 pruebas de controlador y prueba DOM embebida, pendientes de CI. CI conjunta anterior v0.3.4/v0.11 finalizó SUCCESS en ambos runners (Windows 49001957003 y Android 49001957025); nueva combinación requiere nueva CI. No se aprobaron gates bilaterales ni se modificó main. Pendiente prueba humana, instructor y WIP de Jorge.
