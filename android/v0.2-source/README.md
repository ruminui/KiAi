# KIAI v0.2 — Luciano & Jorge
Prototipo de comparación de movimiento corporal, no entrenador profesional validado. Mantener la cámara fija y practicar sin contacto, despacio, con espacio libre. No evaluar lesiones ni fuerza, impactos, equilibrio real, manos o pies finos. El valor porcentual mide similitud angular con una referencia, no destreza. No se almacenan videos; sí ángulos en el dispositivo. Los archivos JSON importados se marcan sin aprobación.

## Android APK (pendiente de compilación)
Requiere JDK 17, Android SDK plataforma 35, build tools 35.0.0, Gradle 8.9, Node/npm y acceso a Internet **durante compilación**. El APK previsto contiene el modelo y WASM y no declara permiso INTERNET. Desde la raíz en Bash (Git Bash/WSL/Linux):

```
bash scripts/prepare-assets.sh
node --test web/tests/*.test.mjs
gradle -p android :app:assembleDebug
```
APK esperado: `android/app/build/outputs/apk/debug/app-debug.apk`. Verificar con `apksigner verify --verbose` y probar en teléfono Android 8+ con WebView actualizado. APK debug firmado automáticamente por Gradle, no para Play Store. En Android Studio abrir carpeta `android`, sincronizar después de preparar assets y seleccionar Build APK. No se ha ejecutado esa compilación en esta sesión: no hay SDK y DNS externo no responde.

## Alternativa GitHub Actions
Subir el contenido de esta carpeta a un repositorio propio, activar Actions y ejecutar manualmente `Build KIAI Android APK`. Descargar el artefacto si la ejecución concluye con éxito. Usar runners de cuota gratuita solamente; no habilitar gasto. No se ha creado repo ni ejecutado CI.

## Demo web
`cd web && python -m http.server 8080` y abrir `http://localhost:8080` en Chrome de la misma PC. Para celular requiere alojamiento HTTPS; en web descarga el motor/modelo de Google y jsDelivr. Sin APK no puede abrirse directamente desde archivos del celular. En Android el wrapper intenta cargar desde assets, ofrece TTS nativo y selector de JSON. Requiere verificación de cámara, voz, permisos y almacenamiento en dispositivo.

## Pruebas y datos
18 tests de motor y catálogo en Node. Sin validación de cámara, Android ni exactitud clínica/deportiva. `web/src/catalog.mjs` lista 5 fuentes y 16 opciones; **ningún dataset bruto incluido**. Las referencias locales se capturan en secuencias de 6 segundos. Se pueden elegir, importar/exportar o borrar. El motor compara ocho ángulos 3D estimados, admite una ventana temporal limitada y rechaza datos insuficientes. No reconoce automáticamente técnicas. El importador acepta exclusivamente `kiai-reference-v1` con 10–120 frames, t en ms (máximo 10000), values de 8 ángulos en grados en orden definido en motion.mjs. La conversión de datasets externos requiere homologar articulaciones, revisar licencia, segmentar ensayos y validar con un instructor. No usar estadísticas de fuerza como si se midieran con la cámara.

Ver `docs/VALIDACION.md` para gate de demostración y fuentes.

## Windows: compilador de un clic
Con Android Studio (SDK), Node.js LTS e Internet disponibles, ejecutar `COMPILAR_KIAI.bat`. Descarga Gradle 8.9 comprobando SHA256, prepara el modelo, ejecuta pruebas, compila y verifica firma. Si tiene éxito, deja `KIAI.apk` junto al BAT. Este script no se ha ejecutado en Windows en este entorno. No es el instalador Android: lo genera.
