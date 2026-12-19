/**
 * Coach IA Panel — Agrupa feedback de sesiones por tema y genera lista priorizada de correcciones.
 * 100% LOCAL (offline, $0) — Sin llamadas externas, sin API keys, sin modelos remotos.
 * 
 * @module CoachIA
 */

// ─── Configuración ─────────────────────────────────────────────────────────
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

// ─── CoachIA Class ─────────────────────────────────────────────────────────
class CoachIAClass {
  constructor() {
    this.history = [];
    this.latest = null;
    this.nextId = 0;
  }

  inicializar(config = {}) {
    this.modo = 'local';
    console.log('[CoachIA] Inicializado en modo LOCAL (offline, $0)');
    return this;
  }

  getModo() {
    return 'local';
  }

  setModo(mode) {
    if (mode !== 'local') throw new Error('Solo está disponible el análisis local por reglas.');
    return this;
  }

  nebiusDisponible() { return false; }
  setNebiusApiKey() { throw new Error('No ingreses claves en el navegador.'); }

  agregarFeedback(input) {
    const entry = this.normalize(input);
    if (!entry) return null;
    this.history.push(entry);
    this.history = this.history.slice(-MAX_HISTORY);
    this.latest = null;
    return entry.id;
  }

  getHistorial() { return copy(this.history); }

  limpiarHistorial() { this.history = []; this.latest = null; }

  async analizar() {
    if (this.history.length === 0) {
      return { 
        temas: [], 
        mensaje: 'Insuficiente feedback para analizar',
        modo: 'local',
        timestamp: Date.now()
      };
    }

    const start = performance.now();
    const groups = new Map();
    for (const item of this.history) {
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

    this.latest = {
      temas, totalFeedback:this.history.length, modo:'local', simulado:false,
      tiempoMs:Math.round(performance.now()-start), timestamp:Date.now(),
      resumen:temas.length
        ? 'Ejercicios con diferencias observadas, ordenados por cantidad de sesiones. Revisá las diferencias con tu instructor.'
        : 'Todavía no hay correcciones registradas.'
    };
    return copy(this.latest);
  }

  getUltimoAnalisis() { return this.latest ? copy(this.latest) : null; }

  exportarDatos() { return { historialFeedback:copy(this.history), modo:'local' }; }

  importarDatos(data) {
    if (!data || !Array.isArray(data.historialFeedback)) throw new Error('Historial inválido');
    this.history = data.historialFeedback.slice(-MAX_HISTORY).map(this.normalize).filter(Boolean);
    this.latest = null;
    return this;
  }

  // ─── Private Methods ─────────────────────────────────────────────────────
  normalize(input) {
    if (!input || typeof input !== 'object') return null;
    const feedback = cleanText(input.feedback);
    const corrections = Array.isArray(input.correcciones)
      ? [...new Set(input.correcciones.map(v => cleanText(v)).filter(Boolean))].slice(0,8) : [];
    // A session with no observed correction must not generate a false finding.
    if (!feedback || !corrections.length) return null;
    return {
      id: 'fb_' + Date.now() + '_' + (++this.nextId),
      timestamp: Date.now(),
      tecnica: allowed.has(input.tecnica) ? input.tecnica : 'desconocida',
      modo: input.modo === 'motion' ? 'motion' : 'static',
      feedback, correcciones: corrections,
      score: Number.isFinite(input.score) && input.score >= 0 && input.score <= 100 ? input.score : null,
      fuente: input.fuente === 'sintetica' ? 'sintetica' : 'sesion'
    };
  }
}

const coachIA = new CoachIAClass();

// ─── Export ────────────────────────────────────────────────────────────────
export const CoachIA = coachIA;
export default coachIA;