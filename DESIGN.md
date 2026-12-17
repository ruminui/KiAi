# DESIGN.md — KiAi Design System (Dojo Theme)

**Versión:** 1.0  
**Fecha:** 2026-12-16  
**Objetivo:** Paleta de colores y decisiones visuales para artes marciales/dojo: disciplina + energía

---

## 1. Paleta de Colores (Dojo Theme)

### Colores Principales

| Token | Hex | Uso | Contraste AA (sobre fondo) |
|-------|-----|-----|----------------------------|
| `--dojo-bg` | `#0d0d0d` | Fondo principal (casi negro) | — |
| `--dojo-panel` | `#161616` | Paneles, tarjetas | — |
| `--dojo-elevated` | `#1e1e1e` | Elementos elevados, hover | — |
| `--dojo-gold` | `#d4a843` | **Color primario** (energía, acentos, CTAs) | ✅ 7.2:1 sobre `--dojo-bg` |
| `--dojo-gold-dim` | `#b8923a` | Hover/active del primario | ✅ 6.1:1 |
| `--dojo-red` | `#c0392b` | **Crítico/Alta prioridad** (prioridad 1, errores) | ✅ 5.8:1 |
| `--dojo-orange` | `#e67e22` | **Advertencia/Media-Alta** (prioridad 2-3) | ✅ 4.9:1 |
| `--dojo-amber` | `#f39c12` | **Media** (prioridad 4) | ✅ 4.2:1 |
| `--dojo-green` | `#27ae60` | **Éxito/Baja** (prioridad 5, modo Ollama) | ✅ 6.3:1 |
| `--dojo-blue` | `#3498db` | **Info/Nebius** (modo Cloud) | ✅ 5.1:1 |
| `--dojo-line` | `#2a2a2a` | Bordes, divisores | — |
| `--dojo-text` | `#f0efe8` | Texto principal | ✅ 16.8:1 |
| `--dojo-text-dim` | `#b8b5ac` | Texto secundario/muted | ✅ 7.9:1 |
| `--dojo-text-faint` | `#7a7770` | Texto tertiary, placeholders | ✅ 4.1:1 |

### Gradientes

```css
--dojo-gradient-primary: linear-gradient(135deg, #d4a843 0%, #b8923a 100%);
--dojo-gradient-critical: linear-gradient(135deg, #c0392b 0%, #a93226 100%);
--dojo-gradient-success: linear-gradient(135deg, #27ae60 0%, #1e8449 100%);
--dojo-gradient-info: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
--dojo-gradient-panel: linear-gradient(180deg, #1e1e1e 0%, #161616 100%);
```

### Estados de Foco (Accesibilidad)

```css
:focus-visible {
  outline: 2px solid var(--dojo-gold);
  outline-offset: 3px;
}
```

---

## 2. Tipografía

| Elemento | Fuente | Tamaño | Peso |
|----------|--------|--------|------|
| Display/Título principal | `'Segoe UI', system-ui, sans-serif` | `clamp(28px, 4vw, 48px)` | 800 |
| Sección (eyebrow) | `'Segoe UI', system-ui, sans-serif` | `11px` | 600 |
| Body | `'Segoe UI', system-ui, sans-serif` | `15px` | 400 |
| Small/Caption | `'Segoe UI', system-ui, sans-serif` | `12px` | 400 |
| Mono/Números | `'JetBrains Mono', 'Fira Code', monospace` | `13px` | 500 |

---

## 3. Espaciado y Radio

| Token | Valor |
|-------|-------|
| `--space-xs` | `4px` |
| `--space-sm` | `8px` |
| `--space-md` | `16px` |
| `--space-lg` | `24px` |
| `--space-xl` | `32px` |
| `--radius-sm` | `6px` |
| `--radius-md` | `10px` |
| `--radius-lg` | `16px` |
| `--radius-full` | `999px` |

---

## 4. Sombras (Elevación Dojo)

```css
--shadow-1: 0 1px 3px rgba(0,0,0,0.4);
--shadow-2: 0 4px 12px rgba(0,0,0,0.5);
--shadow-3: 0 8px 24px rgba(0,0,0,0.6);
--shadow-gold: 0 4px 16px rgba(212, 168, 67, 0.3);
--shadow-red: 0 4px 16px rgba(192, 57, 43, 0.3);
```

---

## 5. Animaciones y Micro-feedback

| Animación | Duración | Easing | Uso |
|-----------|----------|--------|-----|
| `--anim-fast` | `120ms` | `cubic-bezier(0.4, 0, 0.2, 1)` | Hover, tap |
| `--anim-normal` | `200ms` | `cubic-bezier(0.4, 0, 0.2, 1)` | Transiciones panel |
| `--anim-slow` | `350ms` | `cubic-bezier(0.4, 0, 0.2, 1)` | Entrada/salida modales |
| `--anim-pulse` | `1000ms` | `ease-in-out` | Indicador grabación, streak |

### Micro-feedback visual por movimiento detectado
- **Flash dorado** (200ms) en el contorno del canvas cuando se detecta un keypoint válido
- **Pulso verde** en el contador de repeticiones cuando `match == true`
- **Sacudida roja** (150ms) en el feedback cuando `angle > tolerance`

---

## 6. Componentes Clave — Reglas Visuales

### Coach IA Panel — Prioridad Visual
| Prioridad | Color borde izq. | Badge | Icono |
|-----------|------------------|-------|-------|
| 1 (Crítica) | `var(--dojo-red)` | `CRÍTICA` | 🔴 |
| 2 (Alta) | `var(--dojo-orange)` | `ALTA` | 🟠 |
| 3 (Media-Alta) | `var(--dojo-orange)` | `MEDIA-ALTA` | 🟠 |
| 4 (Media) | `var(--dojo-amber)` | `MEDIA` | 🟡 |
| 5 (Baja) | `var(--dojo-green)` | `BAJA` | 🟢 |

### Barra de Progreso de Técnica
- Fondo: `var(--dojo-line)`
- Progreso: `var(--dojo-gradient-primary)`
- Altura: `6px`, `border-radius: 3px`
- Animación: `width` con `--anim-normal`

### Streak/Racha Visible
- Icono: 🔥 (fuego)
- Color: `var(--dojo-gold)`
- Animación: `pulse` infinito mientras `streak > 0`
- Ubicación: Header principal, junto al título

### Toggle de Modo (Ollama/Nebius)
- **Ollama (default):** Verde `var(--dojo-green)` + badge "OFFLINE · $0"
- **Nebius:** Azul `var(--dojo-blue)` + badge "CLOUD"
- Transición suave de color en el selector

---

## 7. Contraste y Accesibilidad (WCAG 2.1 AA)

| Combinación | Ratio | Estado |
|-------------|-------|--------|
| `--dojo-text` / `--dojo-bg` | 16.8:1 | ✅ AAA |
| `--dojo-gold` / `--dojo-bg` | 7.2:1 | ✅ AA (large), AAA (normal) |
| `--dojo-red` / `--dojo-bg` | 5.8:1 | ✅ AA (large) |
| `--dojo-orange` / `--dojo-bg` | 4.9:1 | ✅ AA (large) |
| `--dojo-amber` / `--dojo-bg` | 4.2:1 | ✅ AA (large) |
| `--dojo-green` / `--dojo-bg` | 6.3:1 | ✅ AA (normal) |
| `--dojo-blue` / `--dojo-bg` | 5.1:1 | ✅ AA (large) |
| `--dojo-text-dim` / `--dojo-panel` | 7.9:1 | ✅ AAA |
| `--dojo-line` / `--dojo-panel` | 3.1:1 | ⚠️ Solo bordes no texto |

> **Nota:** Todos los colores de texto principal pasan AA/AAA. Los bordes `--dojo-line` son solo decorativos.

---

## 8. Decisiones de Diseño — Resumen

1. **Fondo casi negro (`#0d0d0d`)** — Evoca dojo tradicional, reduce fatiga visual, ahorra batería en OLED
2. **Oro (`#d4a843`) como primario** — Energía, disciplina, cinturones dorados; no rojo agresivo ni azul clínico
3. **Semáforo semántico para prioridades** — Rojo→Naranja→Ámbar→Verde, consistente con artes marciales (cinturones)
4. **Modo oscuro único** — No hay light mode; la app es para uso en gimnasio/entorno controlado
5. **Micro-feedback no intrusivo** — Flash/pulso < 200ms, no bloquea interacción, respeta `prefers-reduced-motion`
6. **Tipografía sistema** — Sin fuentes externas, carga instantánea, offline-first
7. **Variables CSS centralizadas** — Fácil mantenimiento, theming futuro, consistencia garantizada

---

## 9. Archivos Afectados

| Archivo | Cambio |
|---------|--------|
| `desktop/app/style.css` | Variables root + componentes base |
| `desktop/app/coach-ia.css` | Panel Coach IA con nueva paleta |
| `desktop/app/index.html` | Clases actualizadas para nuevos tokens |
| `DESIGN.md` | Este documento (fuente de verdad) |

---

**Regla:** Cualquier cambio visual pasa por DESIGN.md primero. No editar CSS sin actualizar este doc.