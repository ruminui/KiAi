# Checklist de Propiedad Intelectual — KiAi

**Fecha:** 2026-12-16  
**Proyecto:** KiAi (Boxing MVP + Desktop + Android)  
**Titulares:** DJ Scihacker, Luciano, KiAi Contributors

---

## 1. Copyright (Depósito en Argentina)

| Ítem | Estado | Acción | Responsable | Deadline |
|---|---|---|---|---|
| **Código fuente** | ⏳ Pendiente | Depositar en DNDA (Dirección Nacional de Derecho de Autor) | DJ Scihacker | 2026-12-31 |
| **Documentación** | ⏳ Pendiente | Incluir en depósito (README, docs, specs) | DJ Scihacker | 2026-12-31 |
| **Diseños/UI** | ⏳ Pendiente | Capturas de pantalla + mockups | Luciano | 2026-12-31 |
| **Modelos/weights** | ⏳ Pendiente | Verificar licencia MediaPipe (Apache-2.0) | OpenCode | 2026-12-20 |
| **Scripts/herramientas** | ⏳ Pendiente | Incluir en depósito | DJ Scihacker | 2026-12-31 |

**Procedimiento DNDA:**
1. Preparar archivo ZIP con código + docs + licencia
2. Formulario online en `https://www.argentina.gob.ar/dnda`
3. Pago de tasa (aprox. ARS 5.000-15.000 según categoría)
4. Obtener certificado de depósito (válido como prueba de autoría)

---

## 2. Marcas (INPI Argentina)

| Marca | Clase Niza | Estado | Acción | Responsable |
|---|---|---|---|---|
| **KiAi** | Clase 9 (software), Clase 41 (entrenamiento), Clase 42 (SaaS) | ⏳ Pendiente | Búsqueda de antecedentes + presentación | DJ Scihacker |
| **KiAi Boxing** | Clase 9, 41 | ⏳ Pendiente | Presentación conjunta | DJ Scihacker |
| **KiAi logo** | Clase 9, 41 | ⏳ Pendiente | Diseño final + presentación | Luciano |
| **KiVision** | Clase 9, 42 | 💡 Futuro | Reservar nombre | Equipo |
| **KiFun / KiAura / KiDance / KiFit / KiLab** | Clase 9, 41, 42 | 💡 Futuro | Evaluar portfolio | Equipo |

**Procedimiento INPI:**
1. Búsqueda de antecedentes (gratis en `https://marcas.inpi.gob.ar`)
2. Clasificación de Niza correcta
3. Presentación online con poder (si usa agente) o directo
4. Pago de tasas (aprox. ARS 15.000-25.000 por clase)
5. Publicación en Boletín Oficial (oposición 30 días)
5. Concesión → certificado de registro (válido 10 años, renovable)

**Costos estimados:** ARS 50.000-80.000 total (3 marcas × 2-3 clases)

---

## 3. Avisos en Archivos Fuente (Headers SPDX)

| Archivo | Header | Estado |
|---|---|---|
| `LICENSE` | Apache-2.0 full text | ✅ Creado |
| `NOTICE` | Atribuciones terceros | ✅ Creado |
| `agentverse/kiai_agent.py` | `# SPDX-License-Identifier: Apache-2.0` | ✅ Agregado |
| `agentverse/fetch_users_ping.py` | `# SPDX-License-Identifier: Apache-2.0` | ✅ Agregado |
| `desktop/main.go` | `// SPDX-License-Identifier: Apache-2.0` | ⏳ Pendiente (rama offline) |
| `desktop/app/*.js` | `// SPDX-License-Identifier: Apache-2.0` | ⏳ Pendiente (rama offline/boxing-mvp) |
| `desktop/app/*.html` | `<!-- SPDX-License-Identifier: Apache-2.0 -->` | ⏳ Pendiente |
| `android/**/*.java` | `// SPDX-License-Identifier: Apache-2.0` | ⏳ Pendiente |
| `android/**/*.kt` | `// SPDX-License-Identifier: Apache-2.0` | ⏳ Pendiente |
| `scripts/*.py` | `# SPDX-License-Identifier: Apache-2.0` | ⏳ Pendiente |
| `docs/*.md` | `<!-- SPDX-License-Identifier: Apache-2.0 -->` | ⏳ Pendiente |

**Formato recomendado por archivo:**

```python
# Python
# SPDX-License-Identifier: Apache-2.0
# Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors
```

```go
// Go
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors
```

```javascript
// JavaScript
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors
```

```html
<!-- HTML -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors -->
```

```java
// Java/Kotlin
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors
```

---

## 4. Licencia del Proyecto

| Decisión | **Apache-2.0** | Justificación |
|---|---|---|
| Licencia principal | ✅ `LICENSE` | Patent grant, permisiva, compatible comercial |
| Archivo NOTICE | ✅ `NOTICE` | Atribuciones MediaPipe, uAgents, etc. |
| Headers SPDX | 🟡 Parcial | Completar en todas las ramas |
| CONTRIBUTING.md | 🟡 Pendiente | Documentar que contribuciones = Apache-2.0 |

---

## 5. Dependencias de Terceros (Inventario)

| Dependencia | Licencia | Compatible Apache-2.0 | Acción |
|---|---|---|---|
| MediaPipe (Google) | Apache-2.0 | ✅ | Incluir en NOTICE |
| uAgents (Fetch.ai) | Apache-2.0 | ✅ | Incluir en NOTICE |
| httpx | BSD-3-Clause | ✅ | Compatible |
| MediaPipe Tasks | Apache-2.0 | ✅ | Incluir en NOTICE |
| Node.js (runtime) | MIT | ✅ | Compatible |
| Go (runtime) | BSD-3-Clause | ✅ | Compatible |

---

## 6. Secrets y Credenciales (NO en repo)

| Secret | Dónde configurar | Nunca en repo |
|---|---|---|
| `ASI1_API_KEY` | Env var / GitHub Secrets / .env.local | ✅ |
| `FETCH_HMAC_SECRET` | Env var / GitHub Secrets / .env.local | ✅ |
| `MERCADOPAGO_ACCESS_TOKEN` | Env var / GitHub Secrets | ✅ |
| `BUYMEACOFFEE_WEBHOOK_SECRET` | Env var | ✅ |
| `CAFECITO_WEBHOOK_SECRET` | Env var | ✅ |

**Archivo `.env.example` (template, commitear):**
```bash
ASI1_API_KEY=
FETCH_HMAC_SECRET=
MERCADOPAGO_ACCESS_TOKEN=
BUYMEACOFFEE_WEBHOOK_SECRET=
CAFECITO_WEBHOOK_SECRET=
```

---

## 6. Próximos Pasos Prioritarios

| Prioridad | Acción | Responsable | Deadline |
|---|---|---|---|
| 1 | Completar headers SPDX en todas las ramas | OpenCode | 2026-12-20 |
| 2 | Depositar copyright en DNDA | DJ Scihacker | 2026-12-31 |
| 3 | Búsqueda de antecedentes marca "KiAi" | DJ Scihacker | 2026-12-20 |
| 4 | Presentar marca "KiAi" en INPI | DJ Scihacker | 2027-01-15 |
| 5 | Diseñar logo final + registrar | Luciano | 2026-12-31 |
| 6 | Actualizar CONTRIBUTING.md con licencia | OpenCode | 2026-12-20 |
| 7 | Crear .env.example | OpenCode | 2026-12-18 |

---

## 7. Recursos y Enlaces

- **DNDA (Copyright AR):** https://www.argentina.gob.ar/dnda
- **INPI (Marcas AR):** https://www.argentina.gob.ar/inpi
- **Búsqueda marcas:** https://marcas.inpi.gob.ar
- **Clasificación Niza:** https://www.wipo.int/classifications/niza/es/
- **SPDX License List:** https://spdx.org/licenses/
- **REUSE Specification:** https://reuse.software/ (para headers automatizados)

---

**Nota:** Este checklist es vivo. Actualizar en cada release y en cada hito de IP.
