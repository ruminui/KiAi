# Validación y procedencia
- Kyokushin: https://doi.org/10.1038/s41597-021-00801-5 (Szczęsna et al., 2021); datos C3D, DOI de metadata https://doi.org/10.6084/m9.figshare.13164848. Licencia del artículo no garantiza cada archivo. 
- Karate bases: https://github.com/luiz-pavani/karate-stances-dataset-scripts y https://doi.org/10.6084/m9.figshare.32288943. CC0 declarado en repo; código MIT. No se descargaron archivos.
- MADS: https://visal.cs.cityu.edu.hk/research/mads/; términos de datos por verificar.
- UMONS: https://github.com/numediart/UMONS-TAICHI; CC BY-NC-SA 4.0, no incluir comercialmente sin permiso compatible.
- MA-Pose: https://doi.org/10.6084/m9.figshare.30455879.v1; CC BY 4.0 informado por NLM; revisar procedencia y derechos; clasificación no equivale a calidad técnica.
- MediaPipe https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker y https://github.com/google-ai-edge/mediapipe-samples/tree/main/examples/pose_landmarker/android.

## Gate para una demo
1. APK compila y firma debug; registrar SHA256 y versión. Instalar en teléfono real.
2. Cámara funciona, denegar permiso produce error claro, detener cierra cámara, cambiar app detiene seguimiento, modo avión funciona con assets locales, probar TTS local.
3. Grabar una referencia supervisada y repetir; hacer variaciones lentas y confirmar feedback comparativo. Probar ocultación y fuera de cuadro; no emitir score si hay información insuficiente.
4. Probar importar/exportar y reiniciar; confirmar persistencia; comparar cámara frontal y trasera manteniendo orientación de referencia.
5. Instructor valida técnica y mensajes antes de afirmar corrección. Medir falsas alarmas y error angular contra datos de referencia; separar participantes entre calibración y validación. Sin estas pruebas no declarar producto terminado.
