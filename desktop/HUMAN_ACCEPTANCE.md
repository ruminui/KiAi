# Protocolo de aceptación física — KiAi Desktop

No ejecutar hasta tener un artefacto de CI exitoso del candidato que se va a probar, con hashes SHA-256. Descargar de Actions únicamente desde el repositorio oficial. EXE experimental sin firma comercial; no desactivar Windows Defender, SmartScreen ni otras protecciones. Si el sistema lo bloquea, registrar el bloqueo y detener.

## Datos mínimos de cada reporte

Fecha; versión y SHA de commit; SHA-256 del EXE (PowerShell: Get-FileHash .\KiAi.exe -Algorithm SHA256); versión de Windows y navegador; modelo de webcam; caso; resultado PASS/FAIL/BLOCKED; duración; pasos para reproducir; evidencia autorizada sin datos personales. No publicar videos ni coordenadas corporales en el repo público.

## Orden de pruebas físicas

| ID | Acción | Resultado esperado |
|---|---|---|
| W01 | Instalar y abrir como usuario estándar; cerrar y abrir de nuevo | Arranca sin IDE, sin privilegios admin y sin desactivar protección |
| W02 | Ejecutar portable y seleccionar cámara | Imagen y esqueleto alineados, cámara correcta |
| W03 | Denegar permiso, desconectar cámara, volver a conectar | Mensaje entendible, ningún resultado obsoleto, reinicio posible |
| W04 | Probar encuadre completo, salida y regreso, pausa | Se invalida puntuación al faltar articulaciones o señal, se recupera con imagen válida |
| W05 | Con instructor, registrar guardia de referencia y compararla | Diferencias articulares claras, voz configurable; no afirmar técnica correcta por similitud |
| W06 | Con instructor, grabar ciclo lento y comparar 10 ciclos válidos y 5 interrumpidos | 10/10 ciclos válidos contados, 0/5 interrumpidos contados en conjunto acordado |
| W07 | Guardar, cerrar, reabrir, exportar, importar y borrar historial de prueba | Persistencia, datos válidos recuperados; referencias conservadas al borrar historial |
| W08 | Desconectar red antes de iniciar EXE completo; iniciar modelo y cámara | Entrenamiento principal sin CDN ni descarga externa; voz depende de voces locales instaladas |
| W09 | 15 minutos de entrenamiento no continuo físicamente (pausas permitidas) con app abierta | Sin crash, bloqueo o pérdida de historial; cámara liberada al detener |
| W10 | Tres adultos sin ayuda realizan elegir, ver, practicar, resultado | 3/3 completan flujo; registrar dificultades, no ajustar umbrales después de ver resultados |

## Instructor y validación

Acordar ejemplos autorizados, mismo lado, vista y fase. No contacto, no dolor, no movimientos forzados. Etiquetas de similitud a referencia, no diagnósticos ni certificación. Aplicar conjunto y denominadores de DELIVERY_CRITERIA.md; registrar también abstenciones. Si no hay instructor o permiso, BLOCKED, no reemplazarlo por etiquetas sintéticas. Aceptación de ambas plataformas y revisión de Jorge siguen siendo condiciones de cierre.

## Estado inicial

Pendiente de ejecución humana. Este protocolo no certifica resultado alguno. Los casos automatizados y el empaquetado offline se comprueban por CI antes de solicitar el turno físico. No es necesario repetir manualmente las pruebas unitarias.
