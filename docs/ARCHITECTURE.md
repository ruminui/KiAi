# Arquitectura / Architecture

## Flujo conceptual

```mermaid
flowchart LR
    A[Camera] --> B[Pose estimation]
    B --> C{Sufficient confidence?}
    C -->|Yes| D[Angular features]
    C -->|No| E[Reframe and retry]
    R[Reference sequence] --> F[Comparison]
    D --> F
    F --> G[Visual or voice feedback]
```

El flujo resume el diseño; cada implementación puede variar. El Android v0.2 recuperado estima ocho ángulos y compara secuencias dentro de una ventana temporal. Rechaza comparaciones con datos insuficientes. No certifica corrección técnica.

## Límites

La cámara no mide directamente fuerza, impacto, equilibrio físico ni lesiones. Las referencias requieren revisión humana. No se garantiza que los módulos Android y Windows compartan un mismo contrato de datos hasta verificarlo con ambas ramas.

## Ramas de desarrollo

- [Android coach](https://github.com/ruminui/KiAi/tree/android/coach-v06)
- [Android development](https://github.com/ruminui/KiAi/tree/dev/chatgpt-android)
- [Windows](https://github.com/ruminui/KiAi/tree/desktop/windows)

La documentación transversal vive en main; evitar mover fuentes o fusionar ramas sin revisar el trabajo de los colaboradores.
