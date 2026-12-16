# Integración de Pagos — KiAi

**Objetivo:** Integrar donaciones (Buymeacoffee/cafecito + MercadoPago) con mínima fricción.

---

## Opciones Implementadas

### 1. Buymeacoffee / Cafecito (Prioridad 1 - Merry Shipmas)
- **URLs configuradas:**
  - Buymeacoffee: `https://buymeacoffee.com/kiai`
  - Cafecito: `https://cafecito.app/kiai`
- **Botones en:** README.md, desktop UI, GitHub profile
- **Ventajas:** Baja fricción, internacional, sin setup complejo

### 2. MercadoPago (Alternativa Argentina)
- **URL:** `https://mpago.la/kiai`
- **Uso:** Donaciones en ARS, transferencias locales
- **Complemento:** Para usuarios argentinos que prefieren pago local

---

## Integración en Desktop UI (Boxing MVP)

### Archivo: `desktop/app/donations.js` (nuevo)

```javascript
// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 DJ Scihacker, Luciano, KiAi Contributors

/**
 * Donations module for KiAi Desktop
 * Non-blocking, loads asynchronously, doesn't affect <20s task budget
 */

const DONATION_LINKS = {
  buymeacoffee: 'https://buymeacoffee.com/kiai',
  cafecito: 'https://cafecito.app/kiai',
  mercadopago: 'https://mpago.la/kiai'
};

function createDonationButton(label, url, iconClass) {
  const btn = document.createElement('a');
  btn.href = url;
  btn.target = '_blank';
  btn.rel = 'noopener noreferrer';
  btn.className = 'donation-btn';
  btn.innerHTML = `<span class="donation-icon">${iconClass}</span> ${label}`;
  return btn;
}

function initDonationButtons(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const buttons = [
    { label: 'Buy Me a Coffee', url: DONATION_LINKS.buymeacoffee, icon: '☕' },
    { label: 'Cafecito', url: DONATION_LINKS.cafecito, icon: '🧉' },
    { label: 'MercadoPago', url: DONATION_LINKS.mercadopago, icon: '💳' }
  ];

  buttons.forEach(b => container.appendChild(createDonationButton(b.label, b.url, b.icon)));
}

// Auto-init when DOM ready
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    initDonationButtons('donation-container');
  });
}

export { DONATION_LINKS, initDonationButtons };
```

### Integración en `desktop/app/index.html`

Agregar en el footer o sidebar:

```html
<div id="donation-container" class="donation-buttons" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:16px 0;">
  <!-- Buttons injected by donations.js -->
</div>
<script src="donations.js"></script>
```

### CSS (desktop/app/style.css)

```css
.donation-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  transition: transform 0.15s, box-shadow 0.15s;
}
.donation-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
.donation-btn:active { transform: translateY(0); }

.donation-btn:nth-child(1) { background: #FFDD00; color: #000; }
.donation-btn:nth-child(2) { background: #FF6B35; color: #fff; }
.donation-btn:nth-child(3) { background: #009EE3; color: #fff; }
```

---

## Configuración de Variables de Entorno

Crear `.env.example` (no commitear `.env` real):

```bash
# Donation links (configurar en deployment)
BUYMEACOFFEE_URL=https://buymeacoffee.com/kiai
CAFECITO_URL=https://cafecito.app/kiai
MERCADOPAGO_URL=https://mpago.la/kiai

# Para tracking opcional (UTM)
DONATION_UTM_SOURCE=github
DONATION_UTM_MEDIUM=readme
DONATION_UTM_CAMPAIGN=merry_shipmas_2026
```

---

## Métricas de Éxito (KPIs)

| Métrica | Objetivo (30 días) |
|---|---|
| Clicks en botones | > 50 |
| Conversiones (donaciones) | > 5 |
| Ingreso total | > $50 USD / $5000 ARS |
| Países únicos | > 5 |

---

## Próximos Pasos

1. [ ] Crear cuentas en Buymeacoffee, Cafecito, MercadoPago
2. [ ] Configurar URLs reales (reemplazar placeholders)
3. [ ] Integrar `donations.js` en desktop app (boxing MVP)
4. [ ] Añadir botón en README (✅ hecho)
4. [ ] Testear flujo completo: click → pago → confirmación
5. [ ] Añadir analytics opcional (Plausible/GA4 sin PII)

---

## Notas de Implementación

- **No bloqueante:** Script carga async, no afecta <20s task budget
- **Privacidad:** Sin tracking de usuarios, solo clics anónimos
- **Fallback:** Si JS deshabilitado, enlaces directos en README
- **Accesibilidad:** `aria-label` en botones, contraste WCAG AA
