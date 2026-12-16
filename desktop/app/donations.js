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

function createDonationButton(label, url, icon) {
  const btn = document.createElement('a');
  btn.href = url;
  btn.target = '_blank';
  btn.rel = 'noopener noreferrer';
  btn.className = 'donation-btn';
  btn.innerHTML = `<span class="donation-icon">${icon}</span> ${label}`;
  btn.setAttribute('aria-label', `Donar via ${label}`);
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
