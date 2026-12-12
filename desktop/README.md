# KiAi Desktop — Windows

Versión de referencia: v0.3. Código fuente, instalador EXE y versión portable pendientes de importar desde el paquete original. No hay instalador publicado en este repositorio todavía.

Antes de publicar: revisar dependencias y licencias; verificar instalación, webcam y ejecución en Windows real.

## Checkpoint 2026-12-12 — importación parcial v0.3

Importados y verificados por hash Git contra el paquete original:
- `app/engine.js` — 3b461fe79af41f99a5c65dbd521c483d0c0cba33
- `app/motion.js` — c29cdf9650de3cf2263dc57db42a9db91d2a3c87

59/59 pruebas Node del paquete local original volvieron a pasar en Linux. No equivale a CI remoto ni a prueba real de cámara. Restan importar la interfaz, el servidor Go, las pruebas y el instalador. El ejecutable previo no está firmado ni probado en Windows. La similitud angular no certifica corrección marcial.

## Colaboración con Jorge y sus agentes

- GitHub es la fuente de verdad; revisar main, ramas y PRs antes de cada lote de cambios.
- Trabajar en desktop/ sobre desktop/windows; acordar contratos compartidos antes de modificarlos.
- Registrar cada mejora en un commit con pruebas, versión y limitaciones. No sobrescribir cambios concurrentes ni forzar push; no fusionar sin revisión y autorización.
- No subir credenciales, videos personales, datos biométricos de usuarios ni recursos sin licencia: el repositorio es público.

## Checkpoint 2026-12-12 — v0.3.1 desarrollo

- Restaurados los seis archivos de la app web, el servidor/instalador Go, go.mod, dos suites JS, pruebas Go y prueba DOM con datos sintéticos.
- Nueva guía de seis ejercicios con instrucciones adaptadas al modo estático o movimiento. No constituye demostración de experto ni referencia marcial validada. Limpieza de ángulos anteriores al cambiar técnica.
- En Linux: 59/59 pruebas Node, 2/2 pruebas Go, 12/12 comprobaciones DOM Chromium con datos sintéticos; compilación cruzada Windows x64 exitosa. Los seis archivos web, go.mod y tres archivos de pruebas JS/DOM coinciden byte a byte por hash Git con la copia probada. Los archivos Go remotos fueron transcritos con distinto formato y su CI aún debe confirmarse.
- Workflow Windows: .github/workflows/desktop.yml; comprobar ejecución y artefactos antes de considerar el build remoto válido.

### Construcción local desde desktop/

Requisitos de desarrollo: Go 1.23+ y Node 22. No se requiere Python para ejecutar la app; la prueba DOM opcional usa Python/Playwright y Chromium.

```powershell
node --test tests/engine.test.js tests/motion.test.js
go test ./...
go build -trimpath -o KiAi.exe .
Copy-Item KiAi.exe Instalar.exe
```

En Windows: ejecutar KiAi.exe para modo portable, o Instalar.exe para instalación por usuario. Cerrar versiones anteriores si ocupan el puerto 18743. Se requiere conexión para descargar MediaPipe; cámara y correcciones reales, instalación, firma, validación marcial, referencias demostrativas aprobadas y compatibilidad Android pendientes. No se subieron binarios de la copia local ni se creó release. Los videos no se deben publicar.

## Checkpoint — control de bloqueo de visión

Código: ecce6dce9f57af1bfe50a04592c2a234e5e710fe; regresión: adfeb2875395a7494f84db25b9f4525ca3b0a73a. G03/G04/G09 de los criterios de entrega.

- Si una inferencia demora 1 s, se invalida la medición anterior, se limpia el esqueleto y se cancela voz; a los 8 s de espera se detiene la sesión, se descarta la instancia y se permite reiniciar. Los callbacks de una instancia descartada se ignoran. Inicialización con límite de 25 s, además del límite de descarga del script. No se garantiza recuperación de recursos internos de un motor externo bloqueado.
- Pruebas locales Linux: 59/59 Node, 2/2 Go, 15/15 comprobaciones Chromium con datos sintéticos (tres nuevas para bloqueo/timeout); compilación cruzada Windows amd64 exitosa. Blobs de app.js y browser_motion.py coinciden con las copias probadas: b8e9cb2b2adefa91c07636b2cced4b20eca8e011 y 76aa6879fd5933f95a82ae43313ae0799f859655. Sin cámara real ni modelo externo en pruebas DOM. CI no ejecuta todavía la suite DOM.
- PR #1 Android y PR #3 criterios comunes están abiertos; no se fusionaron. El alcance de offline y la numeración 10 vs 12 gates requieren consenso; mantener los criterios existentes hasta acordarlo. No se marca ningún gate bilateral PASS por este cambio.

## Checkpoint — enseñanza visual por fases

Código: 4134e4a461db32a3d473cdfac3d23a5fcefa8476. G02/G08/G09. Seis ejercicios con tres esquemas originales navegables por ejercicio, disponibles sin cámara ni red. Se reinicia la fase al cambiar de técnica; los esquemas no alimentan la puntuación. Son ayudas gráficas no anatómicas, no ejemplos de instructor validados ni referencias numéricas. La versión visible sigue siendo v0.3.1 de desarrollo.

Pruebas locales Linux del 12/12/2026: 59/59 Node, 2/2 Go, 17/17 comprobaciones DOM Chromium con datos sintéticos, compilación cruzada Windows amd64 exitosa. Los cuatro archivos cambiados coinciden byte a byte con los probados (app/index.html: 0a7734d70fe56b4dcd1b7e7ce244815b4ca97e64; app/style.css: 90a7a8c10ed4166851f27dfc47c61b2f4680f132; app/app.js: 482d2515ba846455654d719539913e043d684fde; tests/browser_motion.py: 84a9310bf239b91494b0a334dffd81fb27bdaeb0). La copia Go local conserva diferencias de formato frente al servidor remoto; no afirmar igualdad de binarios. CI anterior exitoso: https://github.com/ruminui/KiAi/actions/runs/48993895885. CI del nuevo cambio pendiente de confirmar. PR #1 y #3 abiertos. Pendientes: demostraciones de instructor autorizadas, validación real de cámara/instalación, alcance offline consensuado e integración Android. Sin nuevos gates completos.

## Checkpoint — devolución articular explicable

Código y pruebas: fc214e9dce14cc8025575044ea0339aae540bf9c. G03/G04/G05/G09. Se muestran ángulo actual, referencia y diferencia angular con signo en modo estático; no son órdenes biomecánicas. La cobertura cuenta solo articulaciones exigidas por el ejercicio. Si falta una, se ocultan las diferencias y se identifica qué no es visible. En modo movimiento solo se muestran ángulos actuales hasta evaluar el ciclo. Se limpian mediciones al cambiar de técnica, se espera un fotograma nuevo tras calibrar y se reinician los contadores al terminar sesión.

Pruebas locales Linux: 64/64 Node (+5), 2/2 Go, 20/20 comprobaciones Chromium sintéticas (+3), compilación cruzada Windows amd64 exitosa. Los seis blobs cambiados coinciden con los probados; SHA256 del EXE local no publicado: 1d28796721c072105871a3fa75b15963fc23a9988b1d4c26c63c0759530ce111. No equivale a ejecutar en Windows ni a validar precisión marcial. CI anterior exitoso: https://github.com/ruminui/KiAi/actions/runs/48995983602. CI del nuevo cambio pendiente de confirmación. PR #1 y #3 siguen abiertos; no se modificaron otras ramas. Sin nuevos gates de aceptación bilateral cerrados.

## Checkpoint — control de privacidad e historial

Código: a9fdc562041e4df894ca29e909de19470f2c051d; CI: 44e847c83ddd86d0c000c94479bce872266b7e9f. G06/G07/G09. Borrado explícito y separado de historial de posturas y movimientos, con confirmación, cierre de sesión activa y conservación de referencias. Si falla la escritura, se conserva la copia disponible; una sesión no persistida permanece exportable en memoria mientras la app siga abierta. No se eliminó ningún dato real durante el desarrollo. El borrado lógico del almacenamiento de la app no garantiza eliminación forense ni de exportaciones previas.

Evidencia local Linux: 64/64 Node, 2/2 Go (sin caché), 24/24 comprobaciones DOM Chromium con almacenamiento y datos sintéticos (4 nuevas), compilación cruzada Windows amd64 exitosa. Los cuatro archivos cambiados coinciden con los probados por hash Git. CI anterior exitoso: https://github.com/ruminui/KiAi/actions/runs/48996599267. La nueva CI incluye Playwright 1.57.0 y Chromium como requisito de compilación Windows; resultado remoto pendiente. No es prueba de cámara física. Permanecen pendientes validación con instructor, instalación/uso real, offline del modelo, aceptación Android y acuerdo de alcance con Jorge. Sin nuevos gates bilaterales cerrados.

## Checkpoint — v0.3.2 empaquetado local del modelo

Código/CI: a2a57b325ba8c810831a7ecdbf1fd21c1dace368. G01/G03/G07/G09. Se elimina el CDN durante la ejecución; los archivos de pose se sirven desde el EXE con allowlist, MIME explícito (incluye WASM) y CSP que restringe scripts/conexiones a origen local. Si faltan archivos del modelo, falla de manera explícita, sin descarga automática. Versión 0.3.2 evita sobrescribir la instalación 0.3.1.

Construcción completa en desktop/ (requiere red solo para provisionar):

```powershell
node tools/provision-pose.cjs
node --test tests/engine.test.js tests/motion.test.js
go test -count=1 ./...
New-Item -ItemType Directory -Force dist
go build -trimpath -o dist/KiAi.exe .
Copy-Item dist/KiAi.exe dist/Instalar.exe
```

El script obtiene @mediapipe/pose 0.5.1675469404 desde npm sin scripts de instalación, comprueba nombre/versión/licencia declarada Apache-2.0 y genera manifiesto SHA-256 por archivo. Incluye texto de licencia; revisión de redistribución/modelos y atribuciones por titulares aún pendiente. CI requiere verificar los archivos embebidos y ejecutar inferencia real sobre un fotograma vacío sin solicitudes externas antes de subir el artefacto. Voz offline depende de voces locales disponibles; no queda certificada por esta prueba.

Verificación local Linux: 64/64 Node, 3/3 Go, 24/24 comprobaciones DOM sintéticas (91/91 en total), compilación cruzada Windows amd64 exitosa. La red del sandbox no resolvió registry.npmjs.org; el EXE local de desarrollo no incluye el modelo y no se entrega como instalador completo. JS y HTML locales coinciden en hash con GitHub; Go local tiene formato distinto. CI anterior verde: https://github.com/ruminui/KiAi/actions/runs/48997881431. Nuevo CI: https://github.com/ruminui/KiAi/actions/runs/48998879166, provisionamiento exitoso, inferencia real pendiente de confirmación al redactar. Sin nuevos gates bilaterales PASS. No fusionar ni publicar release antes de validación.

Protocolo físico preparado: [HUMAN_ACCEPTANCE.md](HUMAN_ACCEPTANCE.md). No pedir pruebas físicas de un paquete incompleto. Aceptación con cámara, instructor, usabilidad, licencias, Android y jurado permanecen abiertas.

### Confirmación remota del empaquetado local

Run 48998879166, SHA a2a57b325ba8c810831a7ecdbf1fd21c1dace368: SUCCESS. Provisión npm, Go, JS, Chromium sintético, compilación nativa Windows, hashes de assets embebidos, inicialización de MediaPipe real e inferencia sobre fotograma vacío sin solicitudes externas: pasos exitosos. Artefacto experimental no firmado: https://github.com/ruminui/KiAi/actions/runs/48998879166/artifacts/16627735056 (91,817,340 bytes; digest del archivo de artefacto sha256:9c4811bb3d98a597b4b2e2ef901a6021e9b89b54c814c8e77c7df2178f74736f; vence 19/12/2026 UTC). No confundir digest ZIP con hashes de EXE. Todavía no se probó cuerpo humano real ni desconexión física.

Se añadió prueba del instalador para runner Windows desechable: a81f78f264d43741ecb2b0e3c47d1c3e7be358fb; workflow 4af9bf5d7a9795454db579ff6a3d6c521127223e; run 48999114190 pendiente al registrar. Comprueba copia e integridad, destino y directorio de trabajo del acceso directo, reinstalación idempotente y rechazo de sobrescritura. No se ejecuta en una PC personal. El candidato con este gate aún no está aceptado.

## Checkpoint — v0.3.3 evaluación cronometrada (feedback de Android)

Reporte recibido: cámaras frontal/trasera de Android funcionan y siguen movimientos, pero el usuario no obtiene un veredicto útil de postura. No es evidencia física de Windows ni de precisión técnica. Trasladado a Windows: modo estático con referencia previamente calibrada, cuenta regresiva de 3 s, duración elegible 5/10/15 s (10 por defecto), captura de ángulos locales en memoria por intervalos de 250 ms, resultado final con similitud, cobertura, proporción dentro de tolerancia, hasta tres diferencias articulares, dirección y voz. El registro válido se añade al historial. No se graba video. Pausa, interrupción de señal, cambio de técnica/modo/tolerancia, ocultar ventana o cancelar invalidan el intento. Sin referencia no se emite veredicto. Las referencias requieren aprobación del instructor; no se inventan valores marciales ni se usan los esquemas para puntuar. Para movimiento dinámico se conserva la comparación por ciclos existente.

Contrato propuesto para Android: la unidad de tiempo es ms, ángulos en grados, evaluación de postura en bins de 250 ms, mínimo 80% de bins válidos y ninguna racha de 4 bins vacíos; sin cobertura suficiente estado insufficient y score null. Con cobertura suficiente, near si >=80% de bins completos dentro de la tolerancia de todas las articulaciones exigidas; si no, different. Estos umbrales son heurísticos de producto, no precisión clínica/deportiva ni certificación. Revisar con Jorge antes de adoptar como contrato compartido.

Código: feda6c99a3959f903d6675edd711ea3ad75852bc, motor 5e305fb6711b890228d7f1725d698264b3a15f0a. Se añadieron 12 casos unitarios y 6 comprobaciones DOM (incluye entrada por callback de visión); verificar su CI antes de declarar PASS. Prueba HTTP incluye timed.js. Corrección de test del instalador: run 48999114190 falló al comparar literalmente ruta larga con ruta corta RUNNER~1 del acceso directo; se usa os.path.samefile para comprobar identidad del archivo y directorio reales, sin omitir el gate. Aún no hay prueba física de Windows ni confirmación de instructor. No se modificó Android ni main.

## Checkpoint v0.3.4 — guardia básica sin calibración (candidato)

La devolución de Luciano en Android indica que una postura realizada no se reconoció. No se conoce la causa exacta sin versión, técnica y diagnóstico de esa sesión. En PC se detectó una dependencia de referencia previa y ausencia de criterios geométricos de manos en la evaluación estática. Se agrega un perfil experimental de guardia frontal cuando no hay referencia guardada: cara, hombros y ambas manos visibles, distancia 3D de cada muñeca a nariz normalizada por ancho de hombros (límite 1.35, adaptado del perfil Android), rechazo de proyección de hombros muy estrecha (0.06 de ancho de imagen, heurística). Se mantienen bins de 250 ms, cobertura >=80%, sin 4 bins consecutivos vacíos y acuerdo simultáneo >=80%. La app diferencia falta de visibilidad, ajuste de mano izquierda/derecha y cumplimiento de estos dos criterios. No afirma que la guardia completa sea correcta. El historial distingue cumplimiento de criterios de similitud angular. Las demás técnicas conservan calibración; los esquemas no son referencias validadas. No se modifica el motor MediaPipe ni Android.

Añadidos 10 casos unitarios y 3 comprobaciones de interfaz; pendientes de CI al registrar. Baseline v0.3.3 CI verde: https://github.com/ruminui/KiAi/actions/runs/48999941090. El perfil experimental exige revisión de instructor, corpus real positivo/negativo, variantes por disciplina/lado/vista, validación de distancias y umbrales, y pruebas físicas. No se cierra G02/G04/G08. Rama separada por coordinación con Jorge; no fusionar sin revisión.

## Checkpoint v0.3.5 — sincronización de evaluación Android v0.12

Se incorporan las cinco prácticas guiadas y cuatro módulos idénticos por blob SHA a Android 79b6562ced47a2724c5bc1b0a996e6934fc9cd13: motion, guide, progress y posture. Adaptador Windows permite encuadre estable 5 s, 8 s de exposición válida acumulada, espera/captura máximas de 35 s, diagnóstico de puntos requeridos, confirmación positiva en vivo y recuperación única de lado coherente tras 1.5 s; no mezcla lados. Resultado final persistente en interfaz, historial local separado y exportable. Modo calibrado/repeticiones anterior conservado. No se graba video. Ejemplos y umbrales ilustrativos, no aprobados por instructor. Nueve pruebas nuevas del controlador y una prueba DOM sobre servidor Windows embebido; CI pendiente. El código Android se mantiene sin cambios en esta rama; no se modifica el trabajo local de Jorge.
