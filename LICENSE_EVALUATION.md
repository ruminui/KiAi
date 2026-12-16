# Evaluación de Licencia para KiAi

**Fecha:** 2026-12-16  
**Autor:** DJ-Scihacker vía ASI:One  
**Decisión:** **Apache-2.0** (archivo LICENSE creado)

---

## Contexto

KiAi es un proyecto open-source de asistente de práctica de artes marciales con cámara, desarrollado para el hackathon Merry Shipmas 2026. El proyecto busca:
- Código abierto y transparente
- Permitir monetización vía donaciones (Buymeacoffee/cafecito, MercadoPago)
- Posibilidad de versión comercial futura (apps de tienda, features premium)
- Colaboración abierta con terceros
- Protección de propiedad intelectual (marcas, copyright)

---

## Opciones Evaluadas

| Licencia | Tipo | Comercial | Patentes | Copyleft | Compatibilidad | Monetización |
|---|---|---|---|---|---|---|
| **Apache-2.0** | Permisiva | ✅ | ✅ Grant | No | Alta (MIT, BSD, GPLv3+) | ✅ Total |
| MIT + CLA | Permisiva | ✅ | No | No | Muy alta | ✅ Total |
| GPLv3 | Copyleft fuerte | ⚠️ Viral | Sí | Sí | Media (solo GPL) | Limitada |
| Dual GPL/Comercial | Híbrida | ✅ (comercial) | Sí | Sí (GPL) | Baja | ✅ Doble vía |

---

## Análisis Detallado

### 1. Apache-2.0 ✅ **SELECCIONADA**

**Ventajas:**
- ✅ Permisiva: permite uso comercial, modificación, distribución, sublicenciamiento
- ✅ **Patent grant** explícito: protege contra demandas de patentes de contribuidores (crítico para CV/ML)
- ✅ No viral: no obliga a abrir código derivado
- ✅ Compatible con MIT, BSD, GPLv3+
- ✅ Requiere atribución y notificación de cambios (transparencia)
- ✅ Permite versiones comerciales propietarias sobre el core abierto
- ✅ Estándar en industria (Android, TensorFlow, Kubernetes, etc.)

**Desventajas:**
- ⚠️ Requiere mantener NOTICE y headers de licencia
- ⚠️ No obliga a compartir mejoras (pero CLA opcional puede cubrir esto)

### 2. MIT + CLA

**Ventajas:**
- Máxima permisividad, simple
- CLA permite requerir asignación de copyright a la organización

**Desventajas:**
- ❌ Sin patent grant (riesgo en CV/ML con MediaPipe, modelos)
- CLA añade fricción a contribuciones externas

### 3. GPLv3 / Dual GPL/Comercial

**Ventajas:**
- Protege que mejoras permanezcan abiertas
- Dual licensing permite vender licencias comerciales

**Desventajas:**
- ❌ Viral: obliga a abrir todo código que se enlace
- ❌ Incompatible con App Store policies (iOS no permite GPLv3)
- ❌ Disuade adopción empresarial
- ❌ Complejidad legal y mantenimiento de dos licencias

---

## Recomendación Final: **Apache-2.0**

### Justificación para KiAi:
1. **Computer Vision / ML**: Patent grant esencial (MediaPipe, modelos, algoritmos)
2. **App Stores**: Compatible con Google Play, Apple App Store, Microsoft Store
3. **Monetización**: Permite versión gratuita (Apache) + features premium propietarios
4. **Colaboración**: Baja barrera para contribuidores externos
5. **Estándar industrial**: Usado por TensorFlow, MediaPipe, OpenCV, Android
6. **Marcas protegidas**: Apache-2.0 no otorga derechos de marca (se maneja aparte)

### Archivos Creados:
- `LICENSE` — Texto completo Apache-2.0 con copyright 2026
- `NOTICE` — (pendiente) Atribuciones de terceros (MediaPipe, etc.)
- Headers de licencia en archivos fuente (próximo paso)

---

## Próximos Pasos

1. ✅ Crear `LICENSE` con Apache-2.0
2. ⏳ Crear `NOTICE` con atribuciones (MediaPipe Apache-2.0, uAgents, etc.)
3. ⏳ Añadir headers de licencia a archivos fuente (`# SPDX-License-Identifier: Apache-2.0`)
4. ⏳ Documentar en `CONTRIBUTING.md` que contribuciones se aceptan bajo Apache-2.0
5. ⏳ Registrar marca "KiAi" (ver `CHECKLIST-PI.md`)

---

## Commit

```bash
git add LICENSE LICENSE_EVALUATION.md
git commit -m "license: add Apache-2.0 license and evaluation doc"
```
