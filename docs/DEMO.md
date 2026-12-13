# Presentación del hackathon

## Problema

Practicar artes marciales sin una devolución visual inmediata dificulta identificar diferencias entre el movimiento realizado y un ejemplo.

## Solución propuesta

KiAi usa la cámara para estimar puntos corporales, comparar ángulos y mostrar diferencias de movimiento respecto de una referencia. El objetivo es ofrecer una práctica guiada accesible desde Android y Windows, sin equipamiento especializado.

## Guion de demostración (90 segundos)

| Tiempo | Acción |
|---|---|
| 0–15 s | Presentar el problema y la propuesta. |
| 15–35 s | Abrir la aplicación verificada, activar la cámara y encuadrar el cuerpo. |
| 35–55 s | Mostrar una referencia y reproducir el movimiento lentamente. |
| 55–75 s | Demostrar una diferencia angular visible y la devolución de la interfaz. |
| 75–90 s | Mostrar resultados, explicar límites y próximos pasos. |

Usar únicamente una compilación comprobada en el dispositivo de presentación. Si la cámara o el seguimiento fallan, explicar el estado sin simular resultados. Practicar sin contacto y con espacio libre. No presentar la similitud angular como exactitud técnica ni como evaluación de lesiones.

## English pitch

KiAi is an experimental camera-based martial arts practice assistant. It estimates body landmarks and compares movement angles with a reference to provide understandable feedback. The goal is an accessible guided practice experience on Android and Windows, complementing rather than replacing human instructors.


## Demo alternativa sin cámara (experimental)

[Descargar HTML y abrir localmente](demo-synthetic-offline.html). Comparación geométrica con datos sintéticos, control por teclado, diferencia angular explicable y feedback efímero. No utiliza cámara, servicios externos, datos personales ni almacenamiento. No sustituye la demostración real ni valida MediaPipe, Android o Windows. 10/10 casos sintéticos de la función angular comprobados en el entorno JavaScript de herramientas, no pruebas de navegador/dispositivo. Pendiente: revisar en navegador móvil, escritorio, lector de pantalla y modo avión antes de desplegar; coordinar con los titulares de KiAi.
