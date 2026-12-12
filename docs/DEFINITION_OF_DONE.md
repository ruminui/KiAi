# KIAI 1.0 — Definition of Done
Propuesta de alcance y aceptación del equipo — 2026-12-12. Proyecto independiente de EXOVIA.

## Meta
Una persona sin conocimientos técnicos puede instalar KIAI en Android o Windows, elegir una práctica de artes marciales, ver un ejemplo, entrenar sin contacto con la cámara y recibir devolución visual y hablada y un resumen de progreso, sin configurar servidores ni herramientas de desarrollo. No es certificación técnica o médica ni sustituto de instructor.

## Gates obligatorios (12/12)
Cada gate tiene estado OPEN, BLOCKED o PASS; PASS exige evidencia vinculada a la misma versión candidata, fecha, SHA, dispositivo/OS, procedimiento y resultado. PARTIAL no suma. Un cambio que invalide evidencia reabre el gate. No se confunde pruebas sintéticas con pruebas físicas.

| ID | Área | Criterio verificable |
|---|---|---|
| G01 | Android | APK firmado, compilado desde fuente versionada con SDK estándar, instalación limpia y actualización (o migración explícita), permisos, apertura y desinstalación en al menos dos teléfonos físicos, uno de gama media. |
| G02 | Windows | Instalador EXE y portable x64 desde fuente versionada; instalación, ejecución, cámara, cierre y desinstalación probados en Windows real; firma o advertencia de firma claramente documentada para demo; sin runtime de desarrollo externo. |
| G03 | UX | Flujo elegir → ver → entrenar → resultado; misma identidad visual, español, controles legibles, sin pasos innecesarios; 3 personas nuevas completan el flujo sin ayuda en <= 3 minutos (sin incluir descarga). |
| G04 | Biblioteca | Al menos 5 ejercicios comunes a ambas plataformas, incluyendo 2 secuencias dinámicas; nombre, pasos, vista de cámara, referencia, límites, origen y licencia; revisión documentada por instructor cualificado para cada uno. Excluir técnicas no aprobadas de la biblioteca de entrega. |
| G05 | Ejemplos | Ejemplo visual/animado de cada ejercicio, fases claras, instrucciones breves, pausa/repetición; correspondencia entre ejemplo y evaluación revisada por instructor. |
| G06 | Visión | Cámara frontal/trasera cuando disponible en Android y webcam Windows; encuadre, landmarks y estado de confianza visibles. En cada dispositivo de G01/G02: 10 minutos de uso sin crash, objetivo >= 10 evaluaciones válidas/s con cuerpo visible en condiciones de prueba registradas. No emitir puntuación sin landmarks suficientes. |
| G07 | Motor | Comparación de posturas y fases ordenadas; no contar fotogramas como repeticiones ni aceptar secuencias incompletas o perdidas. Banco de aceptación: 5 ejercicios x 2 ejecuciones aceptables y 2 desviadas = 20 casos etiquetados por instructor, >= 18/20 concordantes con criterio predefinido; reportar confusiones, vista y limitaciones. No generalizar ese resultado a precisión clínica/deportiva. |
| G08 | Feedback | Instrucción visual y hablada en español, específica y no contradictoria; sin spam, silencio al detener o perder seguimiento, mute y alternativa visual. 5 casos de feedback comprobados por plataforma; objetivo primera indicación <= 2 s tras desviación sostenida y visible. |
| G09 | Progreso | Guardar localmente fecha, ejercicio, duración, repeticiones/ciclos válidos y resumen de similitud; distinguir sin datos de resultado bajo; historial persiste tras reinicio y puede borrarse. Sin video almacenado por defecto. |
| G10 | Fiabilidad | Probar permiso denegado/revocado, cámara ocupada/desconectada, modelo/red no disponible, fondo/reanudación, cambio de ejercicio, detener y reiniciar; liberar cámara y voz, sin puntuación falsa ni crash. Si se requiere internet, aviso claro y reintento funcional. |
| G11 | Privacidad y licencias | Procesamiento local de frames, permisos mínimos, revisión de WebView/orígenes y dependencias, secretos y claves fuera de Git, licencia del proyecto acordada, inventario de terceros con licencia/atribución y revisión de datos. No publicar grabaciones ni datos personales. Sin vulnerabilidad crítica/alta explotable abierta en alcance. |
| G12 | Entrega | PRs Android/Windows revisadas e integradas, suites/CI de ambas plataformas verdes para el SHA candidato, 0 defectos P0/P1 abiertos, notas de release y hashes SHA-256, APK/EXE/portable accesibles, README español/inglés, demo real de 90 s y enlace de presentación. Verificar requisitos vigentes del hackathon, feedback y usuarios reales si aplican, sin inventar evidencia. Aprobación de ambos integrantes antes de publicar/entregar externamente. |

## Alcance cerrado
La v1.0 de hackathon exige estos 12 gates y nada más. Offline total es deseable para una siguiente versión, pero no bloquea v1.0 si se informa la dependencia inicial de internet y G10 pasa; si se promete offline, se vuelve obligatorio y se prueba en modo avión. No son obligatorios pagos, nube, cuentas, rankings, redes sociales, torneos, catálogo exhaustivo ni certificación de técnicas avanzadas. No introducir nuevas funciones antes de cerrar P0/P1 y los gates. Las cifras de ejercicios, usuarios, casos y latencia son metas propuestas, no resultados medidos.

## Medición y estados
- Progreso de entrega = gates PASS / 12. No ponderar por líneas de código, número de commits o pruebas unitarias.
- READY FOR REVIEW: gates técnicos con evidencia; READY FOR DELIVERY: 12/12 PASS, sin P0/P1 y aprobación del equipo.
- Si falta instructor/dispositivo/acceso: BLOCKED con responsable y siguiente acción; nunca declarar completo.
- Cada sesión revisa main, ramas, PRs y esta matriz; ejecuta primero el mayor bloqueo; prueba, registra commit y actualiza evidencia. Trabajar Android y Windows en sus rutas, evitar duplicación y no forzar push.
- P0: seguridad, pérdida de datos, instalación/arranque o cámara inutilizable, puntuación falsa sistemática. P1: flujo central incompleto, error frecuente o salida incorrecta sin alternativa. P2: mejoras no bloqueantes.

## Checkpoint inicial (no es resultado de release)
Android: rama android/coach-v06 y PR #1; README declara 46/46 pruebas locales y firma de APK experimental verificada; faltan SDK y teléfono para esa versión. Windows: desktop/windows README declara 59/59 Node, 2/2 Go, 12/12 DOM sintéticos y compilación cruzada, pendientes Windows real, CI y firma. Main conserva histórico; no hay evidencia suficiente para marcar ningún gate completo de una candidata integrada. 0/12 gates cerrados documentalmente; no significa 0% de código. Actualizar solamente con evidencia.

## Registro por gate
| ID | Estado inicial | Evidencia para cerrar |
|---|---|---|
| G01 | OPEN | APK + SDK/CI + matriz Android |
| G02 | OPEN | EXE/portable + logs Windows |
| G03 | OPEN | 3 sesiones consentidas, anonimizadas |
| G04 | OPEN | revisión de instructor + catálogo |
| G05 | OPEN | ejemplos revisados |
| G06 | OPEN | logs de dispositivos, latencia/FPS |
| G07 | OPEN | dataset autorizado + 20 casos etiquetados |
| G08 | OPEN | 5 casos por plataforma |
| G09 | OPEN | pruebas de persistencia y borrado |
| G10 | OPEN | matriz de fallos |
| G11 | OPEN | revisión de seguridad/licencias |
| G12 | OPEN | CI, revisión, release, demo y aprobación |

Los 12 criterios se congelan para la versión salvo acuerdo explícito del equipo. Si una meta no es alcanzable antes de la fecha de entrega, etiquetar la versión como demo experimental y enumerar los gates que faltan: no cambiar la definición para simular cierre.
