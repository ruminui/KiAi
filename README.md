<div align="center">

<img src="docs/branding/banner.svg" alt="KiAi — Your movement. Your progress." width="100%" />

# KiAi

### Tu movimiento, tu progreso.

**Camera-based martial arts practice assistant · Hackathon 2026**

![Status](https://img.shields.io/badge/status-experimental-D6AB59?style=flat-square)
![Android](https://img.shields.io/badge/Android-in_development-333333?style=flat-square)
![Windows](https://img.shields.io/badge/Windows-in_development-333333?style=flat-square)
[![Web tests](https://github.com/ruminui/KiAi/actions/workflows/web-tests.yml/badge.svg)](https://github.com/ruminui/KiAi/actions/workflows/web-tests.yml)

[Android](https://github.com/ruminui/KiAi/tree/android/coach-v06) · [Windows](https://github.com/ruminui/KiAi/tree/desktop/windows) · [Demo](docs/DEMO.md) · [Project status](docs/PROJECT_STATUS.md) · [Contributing](CONTRIBUTING.md)

</div>

---

## Qué es KiAi

KiAi propone convertir una cámara común en una herramienta de práctica guiada de artes marciales. Estima puntos corporales y compara ángulos de movimiento con referencias, para mostrar diferencias de forma comprensible. Es un complemento experimental para la enseñanza humana, no un reemplazo del instructor.

## Probalo en un minuto

<img src="docs/ui/kiai-web-escritorio.png" alt="Pantalla principal de KiAi: guía de tres pasos, cámara y panel de entrenamiento" width="100%" />

La versión web del motor corre en cualquier navegador moderno, sin instalar nada más que un servidor estático. La cámara necesita `localhost` o HTTPS.

```bash
cd android/v0.2-source/web
python -m http.server 8000      # o: npx serve .
```

Abrir <http://localhost:8000>, tocar **Probar con el ejemplo incluido**, **Activar cámara** y **Repetir secuencia**. El modelo de pose se descarga la primera vez (requiere internet).

### Pruebas

```bash
cd android/v0.2-source/web
node --test tests/*.test.mjs     # Node 20 o superior
```

Las pruebas del motor (ángulos, comparación, fases, importación, referencia de ejemplo y mensajes de error) corren en cada pull request con GitHub Actions.

<details><summary>Vista en celular</summary>

<img src="docs/ui/kiai-web-celular.png" alt="KiAi en pantalla de celular" width="320" />

</details>

## Experiencia propuesta

1. Elegir una técnica o referencia.
2. Activar la cámara y encuadrar el cuerpo.
3. Observar el ejemplo y repetirlo con espacio libre.
4. Recibir devolución visual y, donde esté implementada, por voz.
5. Consultar el resultado de la práctica.

## Plataformas

| Plataforma | Estado de publicación | Acceso |
|---|---|---|
| Android | Fuentes históricas v0.2 disponibles; APK más reciente pendiente de verificar en el repositorio | [Código y guía](android/v0.2-source/) |
| Windows | Importación de la versión de escritorio pendiente de verificar | [Área Windows](desktop/) |

Los instaladores verificados se distribuirán mediante [GitHub Releases](https://github.com/ruminui/KiAi/releases). No se anuncian como disponibles hasta que estén publicados y comprobados.

## Desarrollo activo

| Frente | Rama |
|---|---|
| Android coach | [`android/coach-v06`](https://github.com/ruminui/KiAi/tree/android/coach-v06) |
| Android desarrollo | [`dev/chatgpt-android`](https://github.com/ruminui/KiAi/tree/dev/chatgpt-android) |
| Windows | [`desktop/windows`](https://github.com/ruminui/KiAi/tree/desktop/windows) |
| Presentación e integración | `main` |

Las ramas pueden tener avances que todavía no están integrados en main. Consultar su documentación y pruebas antes de descargar o publicar.

## Tecnología y evidencia

El motor recuperado de Android v0.2 utiliza JavaScript, estimación de pose con MediaPipe y comparación de ocho ángulos corporales; el contenedor Android utiliza Java y WebView. El paquete histórico incluye un informe de 18 pruebas del motor y catálogo aprobadas. No equivale a validar la cámara, la compilación actual ni la precisión deportiva.

- [Informe de pruebas histórico](android/v0.2-source/TEST_RESULTS.txt)
- [Fuentes científicas y validación](android/v0.2-source/docs/VALIDACION.md)
- [Estado verificable del proyecto](docs/PROJECT_STATUS.md)

## Para el jurado y colaboradores

| Documento | Contenido |
|---|---|
| [Demo y pitch](docs/DEMO.md) | Problema, solución y guion de 90 segundos |
| [Mapa del repositorio](docs/REPOSITORY_MAP.md) | Organización y división del trabajo |
| [Contribuir](CONTRIBUTING.md) | Flujo de colaboración y reglas de publicación |
| [Arquitectura](docs/ARCHITECTURE.md) | Flujo conceptual y límites |
| [Roadmap](docs/ROADMAP.md) | Objetivos y criterios de aceptación |
| [Equipo](docs/TEAM.md) | Coordinación de trabajo |
| [Historial](CHANGELOG.md) | Cambios por versión |
| [Checklist de release](docs/RELEASE_CHECKLIST.md) | Validación de instaladores |
| [Privacidad](docs/PRIVACY.md) · [Seguridad](SECURITY.md) | Uso responsable y reportes |

## Participar

[Reportar un error o proponer una mejora](https://github.com/ruminui/KiAi/issues/new/choose) · [Revisar pull requests](https://github.com/ruminui/KiAi/pulls)

## English overview

KiAi is an experimental martial arts practice assistant using camera-based pose estimation and reference-based angular comparison. Our goal is to offer intuitive guided practice on Android and Windows, with clear feedback and transparent limitations.

## Seguridad, privacidad y derechos

Practicar lentamente, sin contacto y con espacio libre. La similitud angular no certifica una técnica ni evalúa lesiones, fuerza o impacto. No incorporar grabaciones privadas, credenciales ni recursos sin autorización. Los datos científicos están catalogados; su inclusión y validación requieren revisión de licencias y metodología.

Repositorio público de un proyecto independiente. La licencia de distribución del proyecto está pendiente de acuerdo entre sus titulares.

---

**KiAi · Hackathon 2026**
