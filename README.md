<div align="center">
  <img src="docs/branding/banner.svg" alt="KiAi — Your movement. Your progress." width="100%" />

  # KiAi
  **Your movement. Your progress. · Tu movimiento, tu progreso.**

  Experimental bilingual movement coach · Merry Shipmas 2026

  [Try V5 — English](https://kiai-hackathon-v5.vercel.app/en/?lang=en) · [Probar V5 — Español](https://kiai-hackathon-v5.vercel.app/?lang=es) · [Website](https://headless-qwboonostfo-exovia-1406.wix-site-host.com/) · [Hackathon project](https://app.merryshipmas.com/try/kiai)
</div>

## Quick Start

Try a four-step guided yoga practice in about one minute, without a camera or sign-up. The timer is optional; the guide advances at your own pace. Ask Kai or Rei for contextual help and change languages without losing your place.

- [Start the guide in English](https://kiai-hackathon-v5.vercel.app/en/?lang=en&start=quick)
- [Empezar la guía en español](https://kiai-hackathon-v5.vercel.app/?lang=es&start=quick)

## What is KiAi?

KiAi explores accessible guidance for movement practice through visual examples, contextual coaching, and optional camera-based observation in supported exercises. The web demo offers martial arts, yoga, mobility and dance-oriented examples. Yoga uses a camera-free guide rather than posture scoring. KiAi is experimental and is not a substitute for a qualified instructor or healthcare professional.

## Availability

| Platform | Status |
| --- | --- |
| Web V5 Quick Start | [Live demo](https://kiai-hackathon-v5.vercel.app/) · updated December 21, 2026 |
| Android | Historical v0.2 sources in [android/](android/); current installable build not established here |
| Windows | Desktop development in [desktop/](desktop/); signed installer and physical device verification pending |

This repository includes historical native and web engine sources. The hosted V5 demo is a separate static deployment; the local instructions below run the historical engine, not hosted V5.

## Run the historical web engine

Requires Python 3 or another static server. A modern browser is recommended. Camera access requires HTTPS or localhost. Third-party pose assets may need internet on first use.

```bash
cd android/v0.2-source/web
python -m http.server 8000
```

Open http://localhost:8000 and try the included example. To test the historical engine (Node.js 20+):

```bash
node --test tests/*.test.mjs
```

## Project documentation

- [Demo and judges' guide](docs/DEMO.md)
- [Availability and limitations](docs/PROJECT_STATUS.md)
- [Privacy and responsible use](docs/PRIVACY.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md) · [Security reporting](SECURITY.md)

## Español

KiAi es un entrenador virtual bilingüe experimental. Su guía rápida ofrece cuatro posturas, tiempos orientativos y ayuda contextual sin cámara. En otros ejercicios, la cámara es opcional cuando la modalidad lo admite. La versión web V5 está publicada; Android y Windows continúan como líneas de desarrollo. No mide fuerza, lesiones ni impacto y no certifica técnica deportiva.

## Credits and rights

KiAi is a hackathon project by Luciano and Jorge. Public availability does not grant a redistribution license; the project's distribution terms remain to be agreed by the rights holders. Third-party assets and dependencies retain their own terms.

Please report feedback through the [project page](https://app.merryshipmas.com/try/kiai) or a [GitHub issue](https://github.com/ruminui/KiAi/issues). Never post private recordings, identifiable body data, keys or credentials.
