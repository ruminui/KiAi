# KiHub / KiAi Labs — v0.1
Fecha: 2026-12-13. Rama aislada desde integration/kiai-1.0 @ 67b4996cfa24e9d6566a87ca1503796a2f2e8ca8.
Propuesta de Jorge: una puerta de entrada viral para el ecosistema, con reutilización del motor de visión.

## Ejecutar
Desde la raíz del repo: `python -m http.server 8080`; abrir http://localhost:8080/kihub/.
En Android/iOS, servir la raíz del repo por HTTPS (no file://). La cámara requiere contexto seguro; la demo no requiere cámara. No desplegar sólo kihub: importa desktop/app/guided/motion.mjs y enlaza android/coach-v0.6/web/index.html.
Tests: `node --test kihub/core.test.mjs`.
No necesita API key ni backend. MediaPipe Tasks Vision 0.10.21 y modelo lite float16/1, descargados en ejecución; no se promete offline. Mantener atribuciones/licencias de upstream; verificar licencias del modelo antes de redistribuirlo.

## Alcance
KiFun: six-seven aproximado por alternancia de altura de muñecas, no detección de dedos ni semántica de memes.
KiAura: reto de sostener una postura; no califica a personas ni apariencia.
KiDance y KiFit: alternancia simple de brazos; no sustituyen entrenador ni certifican técnica.
KiAi: enlace a la aplicación de entrenamiento existente.
Incluye instrucciones gráficas, cámara, overlay, reloj, demo explícitamente sintética, resultado, compartir texto, historial voluntario local y borrado.

## Seguridad y evidencia
No recopila, almacena ni transmite imágenes, landmarks o datos de entrenamiento. El modelo se descarga de terceros, que reciben metadatos normales de red. No hay backend, cuenta, publicidad, clasificación pública ni monetización. Cámara apagada al cancelar, finalizar, ocultar la pestaña o desconectar. Resultado no compartible/guardable en demo.
Para investigación futura: dataset con consentimiento informado separado, finalidad y retención explícitas; excluir menores del dataset inicial; sin captura de fondo.
Prueba ejecutada en entorno JS aislado: 15 comprobaciones sintéticas sobre las funciones que se escribieron en core.mjs. No equivale a prueba del navegador ni del modelo. Suite node reproducible incluida.
Pendientes: ejecutar suite node sobre checkout, verificar Android/Windows/iOS por cámara real (permisos, GPU/CPU, baja luz, pérdida de tracking, cancelación, demo y privacidad), calibrar umbrales y evaluar falsos positivos, empaquetar PWA/offline y APK si corresponde. No publicar ni fusionar antes de revisión de equipo. El nombre y umbrales son provisionales. No se declara PRODUCT_ACCEPTED ni RELEASED_SELLABLE.
