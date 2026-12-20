// Presentation-only helpers: map the camera status text to a visual state.
// Does not change app behaviour; app.mjs keeps writing plain text to #status.
const status = document.getElementById('status');
const STATES = [
  [/en vivo/i, 'live'],
  [/cargando/i, 'loading'],
  [/error/i, 'error'],
  [/sin cuerpo/i, 'warn'],
];
function sync() {
  const text = status.textContent || '';
  const match = STATES.find(([re]) => re.test(text));
  status.dataset.state = match ? match[1] : 'off';
}
if (status) {
  new MutationObserver(sync).observe(status, { childList: true, characterData: true, subtree: true });
  sync();
}
