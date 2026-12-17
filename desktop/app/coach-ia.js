// Coach de sesión local de KiAi. Agrupa observaciones reales por ejercicio.
// No ejecuta modelos generativos ni envía datos a servicios externos.
(function(root) {
'use strict';
const MAX_HISTORY = 1000;
const allowed = new Set(['guardia','jab','cross','patada','bloqueo','postura']);
const copy = x => JSON.parse(JSON.stringify(x));
let history = [], latest = null, nextId = 0;
function cleanText(value, max = 250) {
  return typeof value === 'string' ? value.trim().slice(0,max) : '';
}
function normalize(input) {
  if (!input || typeof input !== 'object') return null;
  const feedback = cleanText(input.feedback);
  const corrections = Array.isArray(input.correcciones)
    ? [...new Set(input.correcciones.map(v => cleanText(v)).filter(Boolean))].slice(0,8) : [];
  // A session with no observed correction must not generate a false finding.
  if (!feedback || !corrections.length) return null;
  return {
    id: 'fb_' + Date.now() + '_' + (++nextId),
    timestamp: Date.now(),
    tecnica: allowed.has(input.tecnica) ? input.tecnica : 'desconocida',
    modo: input.modo === 'motion' ? 'motion' : 'static',
    feedback, correcciones: corrections,
    score: Number.isFinite(input.score) && input.score >= 0 && input.score <= 100 ? input.score : null,
    fuente: input.fuente === 'sintetica' ? 'sintetica' : 'sesion'
  };
}
const CoachIA = {
  inicializar() { return this; },
  getModo() { return 'local'; },
  setModo(mode) {
    if (mode !== 'local') throw new Error('Solo está disponible el análisis local por reglas.');
    return this;
  },
  // Cloud is deliberately unavailable until a consented server-side integration exists.
  nebiusDisponible() { return false; },
  setNebiusApiKey() { throw new Error('No ingreses claves en el navegador.'); },
  agregarFeedback(input) {
    const entry = normalize(input);
    if (!entry) return null;
    history.push(entry);
    history = history.slice(-MAX_HISTORY);
    latest = null;
    return entry.id;
  },
  getHistorial() { return copy(history); },
  limpiarHistorial() { history = []; latest = null; },
  async analizar() {
    const start = performance.now();
    const groups = new Map();
    for (const item of history) {
      // Count one observation per session/technique, not repeated words or video frames.
      if (!groups.has(item.tecnica)) groups.set(item.tecnica,{frecuencia:0,correcciones:new Set()});
      const group = groups.get(item.tecnica);
      group.frecuencia++;
      item.correcciones.forEach(c => group.correcciones.add(c));
    }
    const temas = [...groups.entries()]
      .sort((a,b) => b[1].frecuencia-a[1].frecuencia || a[0].localeCompare(b[0]))
      .slice(0,5).map(([tema,g],i) => ({
        tema, frecuencia:g.frecuencia, severidad:'observada',
        correcciones:[...g.correcciones].slice(0,5), prioridad:i+1
      }));
    latest = {
      temas, totalFeedback:history.length, modo:'local', simulado:false,
      tiempoMs:Math.round(performance.now()-start), timestamp:Date.now(),
      resumen:temas.length
        ? 'Ejercicios con diferencias observadas, ordenados por cantidad de sesiones. Revisá las diferencias con tu instructor.'
        : 'Todavía no hay correcciones registradas.'
    };
    return copy(latest);
  },
  getUltimoAnalisis() { return latest ? copy(latest) : null; },
  exportarDatos() { return { historialFeedback:copy(history), modo:'local' }; },
  importarDatos(data) {
    if (!data || !Array.isArray(data.historialFeedback)) throw new Error('Historial inválido');
    history = data.historialFeedback.slice(-MAX_HISTORY).map(input => {
      const entry = normalize(input);
      if (!entry) return null;
      if (Number.isFinite(input.timestamp) && input.timestamp >= 0 && input.timestamp <= 8640000000000000) entry.timestamp = input.timestamp;
      return entry;
    }).filter(Boolean);
    latest = null;
    return this;
  }
};
if (typeof module !== 'undefined') module.exports = CoachIA;
else root.CoachIA = CoachIA;
})(globalThis);
