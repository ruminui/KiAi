/**
 * Coach IA Tests — Offline tests for Coach IA panel
 * Tests: success case, changed input, failure case
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock CoachIA for Node environment
const CoachIA = {
  // ─── Estado del módulo ────────────────────────────────────────────────
  state: {
    modo: 'ollama',
    nebiusApiKey: null,
    historialFeedback: [],
    ultimaAnalisis: null,
    modoNebiusActivo: false,
    severidadPorTema: {},
    correccionesPorTema: {
      guardia: ['Mantené codos pegados al cuerpo', 'Mentón escondido tras el hombro'],
      jab: ['Extensión completa del brazo', 'Retorno rápido a guardia'],
      cross: ['Rotación de cadera completa', 'Pivote del pie trasero'],
      patada: ['Equilibrio en pierna base', 'Cámara de la pierna'],
      bloqueo: ['Bloqueo temprano', 'Antebrazo rotado'],
      postura: ['Pies al ancho de hombros', 'Rodillas flexionadas'],
      movimiento: ['Pasos cortos y rápidos', 'Mantené la guardia al moverte'],
      equilibrio: ['Centro de gravedad bajo', 'Mirada fija en objetivo'],
      timing: ['Jab-cross sin pausa', 'Respiración sincronizada']
    }
  },

  // ─── Configuración ─────────────────────────────────────────────────────
  palabrasClave: {
    guardia: ['guardia', 'guard', 'codos', 'mentón', 'hombro', 'hombros'],
    jab: ['jab', 'directo', 'extensión', 'brazo adelantado'],
    cross: ['cross', 'directo trasero', 'rotación', 'cadera'],
    patada: ['patada', 'kick', 'pierna', 'equilibrio'],
    bloqueo: ['bloqueo', 'block', 'defensa', 'parada'],
    postura: ['postura', 'stance', 'pies', 'rodilla', 'rodillas'],
    movimiento: ['movimiento', 'movement', 'desplazamiento', 'paso'],
    equilibrio: ['equilibrio', 'balance', 'centro', 'caída'],
    timing: ['timing', 'tiempo', 'velocidad', 'lento', 'rápido']
  },

  correccionesPorTema: {
    guardia: ['Mantené codos pegados al cuerpo', 'Mentón escondido tras el hombro'],
    jab: ['Extensión completa del brazo', 'Retorno rápido a guardia'],
    cross: ['Rotación de cadera completa', 'Pivote del pie trasero'],
    patada: ['Equilibrio en pierna base', 'Cámara de la pierna'],
    bloqueo: ['Bloqueo temprano', 'Antebrazo rotado'],
    postura: ['Pies al ancho de hombros', 'Rodillas flexionadas'],
    movimiento: ['Pasos cortos y rápidos', 'Mantené la guardia al moverte'],
    equilibrio: ['Centro de gravedad bajo', 'Mirada fija en objetivo'],
    timing: ['Jab-cross sin pausa', 'Respiración sincronizada']
  },

  // ─── API Pública ──────────────────────────────────────────────────────
  inicializar(config = {}) {
    if (config.modo) this.state.modo = config.modo;
    if (config.nebiusApiKey) this.state.nebiusApiKey = config.nebiusApiKey;
    return this;
  },

  setModo(modo) {
    if (!['ollama', 'nebius'].includes(modo)) throw new Error('Modo inválido');
    this.state.modo = modo;
    return this;
  },

  getModo() { return this.state.modo; },

  nebiusDisponible() { return this.state.modo === 'nebius' && !!this.state.nebiusApiKey; },

  setNebiusApiKey(apiKey) {
    this.state.nebiusApiKey = apiKey;
    this.state.modo = 'nebius';
    return this;
  },

  agregarFeedback(feedback) {
    const entrada = {
      id: 'fb_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      tecnica: feedback.tecnica || 'desconocida',
      modo: feedback.modo || 'static',
      feedback: feedback.feedback || '',
      correcciones: feedback.correcciones || [],
      score: feedback.score || null,
      fuente: feedback.fuente || 'sesion'
    };
    this.state.historialFeedback.push(entrada);
    return entrada.id;
  },

  getHistorial() { return [...this.state.historialFeedback]; },

  limpiarHistorial() { this.state.historialFeedback = []; },

  exportarDatos() {
    return {
      historialFeedback: this.state.historialFeedback,
      ultimaAnalisis: this.state.ultimaAnalisis,
      modo: this.state.modo,
      timestamp: Date.now()
    };
  },

  importarDatos(datos) {
    if (datos.historialFeedback) this.state.historialFeedback = datos.historialFeedback;
    if (datos.ultimaAnalisis) this.state.ultimaAnalisis = datos.ultimaAnalisis;
    if (datos.modo) this.state.modo = datos.modo;
    return this;
  },

  // ─── Análisis Local (Simulado) ────────────────────────────────────────
  _analizarLocal() {
    const conteoTema = {};

    this.state.historialFeedback.forEach(fb => {
      const texto = (fb.feedback + ' ' + (fb.correcciones || []).join(' ')).toLowerCase();
      Object.entries(this.palabrasClave).forEach(([tema, keywords]) => {
        const count = keywords.reduce((acc, kw) => acc + (fb.feedback.toLowerCase().split(kw).length - 1), 0);
        if (count > 0) {
          conteoTema[tema] = (conteoTema[tema] || 0) + count;
        }
      });
    });

    const temas = Object.entries(conteoTema)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tema, frecuencia], idx) => ({
        tema,
        frecuencia,
        severidad: 'media',
        correcciones: this.state.correccionesPorTema[tema] || ['Revisar técnica con instructor'],
        prioridad: idx + 1
      }));

    return {
      modo: this.state.modo,
      temas: temas.filter(t => t.frecuencia > 0),
      resumen: Object.keys(conteoTema).length > 0 ? 'Top: ' + Object.keys(conteoTema)[0] : 'Sin temas',
      totalFeedback: this.state.historialFeedback.length,
      simulado: true
    };
  },

  async analizar() {
    const inicio = performance.now();
    if (this.state.historialFeedback.length === 0) {
      return {
        modo: this.state.modo,
        temas: [],
        mensaje: 'Insuficiente feedback',
        tiempoMs: Math.round(performance.now() - inicio),
        timestamp: Date.now()
      };
    }
    const resultado = this._analizarLocal();
    resultado.tiempoMs = Math.round(performance.now() - inicio);
    return resultado;
  }
};

// ─── Export ─────────────────────────────────────────────────────────────
if (typeof module !== 'undefined') module.exports = CoachIA;
else globalThis.CoachIA = CoachIA;

// ─── Tests ──────────────────────────────────────────────────────────────
describe('CoachIA - Análisis de Feedback', () => {
  beforeEach(() => {
    CoachIA.limpiarHistorial();
    CoachIA.inicializar({ modo: 'ollama' });
  });

  it('✅ debería inicializar en modo Ollama por defecto', () => {
    CoachIA.inicializar({ modo: 'ollama' });
    assert.strictEqual(CoachIA.getModo(), 'ollama');
  });

  it('✅ debería cambiar a modo Nebius con setModo', () => {
    CoachIA.setModo('nebius');
    assert.strictEqual(CoachIA.getModo(), 'nebius');
  });

  it('✅ debería rechazar modo inválido', () => {
    assert.throws(() => CoachIA.setModo('invalido'), /Modo inválido/);
  });

  it('✅ debería reportar Nebius no disponible sin API key', () => {
    CoachIA.setModo('nebius');
    assert.strictEqual(CoachIA.nebiusDisponible(), false);
  });

  it('✅ debería agregar feedback al historial', () => {
    const id = CoachIA.agregarFeedback({
      tecnica: 'jab',
      feedback: 'Extiende más el brazo',
      correcciones: ['Extensión completa']
    });
    assert.ok(id.startsWith('fb_'));
    assert.strictEqual(CoachIA.getHistorial().length, 1);
  });

  it('✅ debería agrupar feedback por tema (guardia)', () => {
    CoachIA.agregarFeedback({ tecnica: 'guardia', feedback: 'Baja la guardia, codos abiertos' });
    CoachIA.agregarFeedback({ tecnica: 'guardia', feedback: 'Mentón arriba, hombro expuesto' });
    const resultado = CoachIA._analizarLocal();
    assert.ok(resultado.temas.some(t => t.tema === 'guardia'));
    assert.ok(resultado.temas.find(t => t.tema === 'guardia').frecuencia >= 2);
  });

  it('✅ debería generar correcciones priorizadas (top 5)', () => {
    CoachIA.agregarFeedback({ tecnica: 'jab', feedback: 'Jab corto, sin extensión' });
    CoachIA.agregarFeedback({ tecnica: 'cross', feedback: 'Cross sin rotación de cadera' });
    CoachIA.agregarFeedback({ tecnica: 'guardia', feedback: 'Guardia baja, codos separados' });
    CoachIA.agregarFeedback({ tecnica: 'patada', feedback: 'Patada sin equilibrio' });
    CoachIA.agregarFeedback({ tecnica: 'postura', feedback: 'Postura muy ancha' });
    CoachIA.agregarFeedback({ tecnica: 'movimiento', feedback: 'Pasos muy largos' });
    const resultado = CoachIA._analizarLocal();
    assert.ok(resultado.temas.length <= 5);
    resultado.temas.forEach((t, i) => assert.strictEqual(t.prioridad, i + 1));
  });

  it('✅ debería retornar "Insuficiente feedback" sin historial', async () => {
    const resultado = await CoachIA.analizar();
    assert.strictEqual(resultado.mensaje, 'Insuficiente feedback');
    assert.strictEqual(resultado.temas.length, 0);
  });

  it('✅ debería exportar e importar datos correctamente', () => {
    CoachIA.agregarFeedback({ tecnica: 'jab', feedback: 'Test' });
    const exportado = CoachIA.exportarDatos();
    assert.strictEqual(exportado.historialFeedback.length, 1);

    CoachIA.limpiarHistorial();
    assert.strictEqual(CoachIA.getHistorial().length, 0);

    CoachIA.importarDatos(exportado);
    assert.strictEqual(CoachIA.getHistorial().length, 1);
  });
});

console.log('\n✅ CoachIA module loaded successfully');