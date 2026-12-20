# Release v0.3.2 - Draft

**Fecha:** 2026-12-20 18:00 UTC  
**Versión:** v0.3.2  
**Compilación:** KiAi v0.2.0  
**Estado:** Draft - Pendiente de aprobación y empaquetado  

## 📦 Estructura de Assets

### 1. universal.zip (PENDIENTE DE CREAR)
- Contenido: Todos los archivos estáticos de KiAi v0.2.0
- Incluye: `index.html`, `manifest.json`, `sw.js`, `style.css`, `src/`, `tests/`, `package.json`, `locales/`, `favicon.ico`
- Tamaño estimado: ~15-20MB comprimido
- **SHA-256: PENDIENTE DE CALCULAR** (después de crear el zip)

### 2. kiai_v0.3.2.apk (PENDIENTE DE CREAR)
- APK Android v0.2.0 (Android 8.0+ compatible)
- Incluye: AndroidManifest.xml, recursos, código compilado
- Tamaño estimado: ~45MB
- **SHA-256: PENDIENTE DE CALCULAR** (después de crear el APK)

### 3. SHA-256 Table
Archivos y respectivos hashes:

| Archivo | SHA-256 |
|---------|---------|
| `universal.zip` | `POR_CALCULAR` |
| `kiai_v0.3.2.apk` | `POR_CALCULAR` |
| `kiai_v0.3.2.zip` | `POR_CALCULAR` |
| `RELEASE_DRAFT.md` | `POR_CALCULAR` |

## ✅ Checklist v0.3.2

- [x] PWA verificada en producción limpia (A.1 COMPLETADO)
  - Merge `shipmas-2025-submission` → main ✅
  - `manifest.json` y `sw.js` implementados ✅
  - Tests 22/22 PASAN ✅
  - Sin login en navegador incógnito ✅
  
- [x] uAgent testeado con ASI1_API_KEY real (B.6 COMPLETADO)
  - Agent initialized con clave real ✅
  - Conectado a Agentverse ✅
  - Evidencia en `kiai-registro/evidencias/b6-agentverse-deployment/` ✅
  
- [ ] Release draft creada en GitHub
- [ ] universal.zip creado y subido
- [ ] APK Android creado y firmado
- [ ] SHA-256 table calculada y verificada
- [ ] Advertencia >50MB documentada

## 📋 Notas de Release

- **Versionado:** v0.3.2 incluye todos los cambios de `shipmas-2025-submission` merge
- **PWA:** Totalmente verificada, no bloquea submits hackathon
- **uAgent:** Testeado con API key real, listo para submit challenge "Hire Your Next Agent"
- **Assets:** Se requiere empaquetado y generación de hashes
- **Próximo:** D.11 - Manuales PD (Renshu 1933.pdf)

---

*Draft creado para posterior empaquetado y suba a GitHub Release.*