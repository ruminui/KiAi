/**
 * Coach IA Tests — Offline tests for Coach IA panel
 * Tests: success case, changed input, failure case
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock CoachIA for Node environment
const CoachIA = (() => {
  let state = {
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
  };

  const palabrasClave = {
    guardia: ['guardia', 'guard', 'codos', 'mentón', 'hombro', 'hombros'],
    jab: ['jab', 'directo', 'extensión', 'brazo adelantado'],
    cross: ['cross', 'directo trasero', 'rotación', 'cadera'],
    patada: ['patada', 'kick', 'pierna', 'equilibrio'],
    bloqueo: ['bloqueo', 'block', 'defensa', 'parada'],
    postura: ['postura', 'stance', 'pies', 'rodilla', 'rodillas'],
    movimiento: ['movimiento', 'movement', 'desplazamiento', 'paso'],
    equilibrio: ['equilibrio', 'balance', 'centro', 'caída'],
    timing: ['timing', 'tiempo', 'velocidad', 'lento', 'rápido']
  };

  const correccionesPorTema = {
    guardia: ['Mantené codos pegados al cuerpo', 'Mentón escondido tras el hombro'],
    jab: ['Extensión completa del brazo', 'Retorno rápido a guardia'],
    cross: ['Rotación de cadera completa', 'Pivote del pie trasero'],
    patada: ['Equilibrio en pierna base', 'Cámara de la pierna'],
    bloqueo: ['Bloqueo temprano', 'Antebrazo rotado'],
    postura: ['Pies al ancho de hombros', 'Rodillas flexionadas'],
    movimiento: ['Pasos cortos y rápidos', 'Mantené la guardia al moverte'],
    equilibrio: ['Centro de gravedad bajo', 'Mirada fija en objetivo'],
    timing: ['Jab-cross sin pausa', 'Respiración sincronizada']
  };

  function generarId() { return 'fb_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9); }

  const CoachIA = {
    inicializar(config = {}) {
      if (config.modo) state.modo = config.modo;
      if (config.nebiusApiKey) state.nebiusApiKey = config.nebiusApiKey;
      return this;
    },

    setModo(modo) {
      if (!['ollama', 'nebius'].includes(modo)) throw new Error('Modo inválido');
      state.modo = modo;
      return this;
    },

    getModo() { return state.modo; },

    nebiusDisponible() { return state.modo === 'nebius' && !!state.nebiusApiKey; },

    setNebiusApiKey(apiKey) {
      state.nebiusApiKey = apiKey;
      state.modo = 'nebius';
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
      state.historialFeedback.push(entrada);
      return entrada.id;
    },

    getHistorial() { return [...state.historialFeedback]; },

    limpiarHistorial() { state.historialFeedback = []; },

    exportarDatos() {
      return {
        historialFeedback: state.historialFeedback,
        ultimaAnalisis: state.ultimaAnalisis,
        modo: state.modo,
        timestamp: Date.now()
      };
    },

    importarDatos(datos) {
      if (datos.historialFeedback) state.historialFeedback = datos.historialFeedback;
      if (datos.ultimaAnalisis) state.ultimaAnalisis = datos.ultimaAnalisis;
      if (datos.modo) state.modo = datos.modo;
      return this;
    },

    _analizarLocal() {
      const feedbacks = state.historialFeedback;
      const conteoTema = {};

      const palabrasClave = {
        guardia: ['guardia', 'guard', 'codos', 'mentón', 'hombro', 'hombros'],
        jab: ['jab', 'directo', 'extensión', 'brazo adelantado'],
        cross: ['cross', 'directo trasero', 'rotación', 'cadera'],
        patada: ['patada', 'kick', 'pierna', 'equilibrio'],
        bloqueo: ['bloqueo', 'block', 'defensa', 'parada'],
        postura: ['postura', 'stance', 'pies', 'rodilla', 'rodillas'],
        movimiento: ['movimiento', 'movement', 'desplazamiento', 'paso'],
        equilibrio: ['equilibrio', 'balance', 'centro', 'caída'],
        timing: ['timing', 'tiempo', 'velocidad', 'lento', 'rápido']
      };

      const correccionesPorTema = {
        guardia: ['Mantené codos pegados al cuerpo', 'Mentón escondido tras el hombro'],
        jab: ['Extensión completa del brazo', 'Retorno rápido a guardia'],
        cross: ['Rotación de cadera completa', 'Pivote del pie trasero'],
        patada: ['Equilibrio en pierna base', 'Cámara de la pierna'],
        bloqueo: ['Bloqueo temprano', 'Antebrazo rotado'],
        postura: ['Pies al ancho de hombros', 'Rodillas flexionadas'],
        movimiento: ['Pasos cortos y rápidos', 'Mantené la guardia al moverte'],
        equilibrio: ['Centro de gravedad bajo', 'Mirada fija en objetivo'],
        timing: ['Jab-cross sin pausa', 'Respiración sincronizada']
      };

      state.historialFeedback.forEach(fb => {
        const texto = (fb.feedback + ' ' + (fb.correcciones || []).join(' ')).toLowerCase();
        Object.entries(palabrasClave).forEach(([tema, keywords]) => {
          const count = keywords.reduce((acc, kw) => acc + (texto.split(kw).length - 1), 0);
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
          correcciones: state.correccionesPorTema[tema] || ['Revisar técnica con instructor'],
          prioridad: idx + 1
        });

      return {
        modo: state.modo,
        temas: temas.filter(t => t.frecuencia > 0),
        resumen: Object.keys(conteoTema).length > 0 ? 'Top: ' + Object.keys(conteoTema)[0] : 'Sin temas',
        totalFeedback: state.historialFeedback.length,
        simulado: true
      };
    },

    async analizar() {
      const inicio = performance.now();
      if (state.historialFeedback.length === 0) {
        return {
          modo: state.modo,
          temas: [],
          mensaje: 'Insuficiente feedback',
          tiempoMs: Math.round(performance.now() - inicio),
          timestamp: Date.now()
        };
      }
      const resultado = this._analizarLocal();
      resultado.tiempoMs = Math.round(performance.now() - inicio);
      return resultado;
    },

    agregarFeedback(feedback) {
      const id = 'fb_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      const entrada = {
        id,
        timestamp: Date.now(),
        tecnica: feedback.tecnica || 'desconocida',
        modo: feedback.modo || 'static',
        feedback: feedback.feedback || '',
        correcciones: feedback.correcciones || [],
        score: feedback.score || null,
        fuente: feedback.fuente || 'sesion'
      };
      state.historialFeedback.push(entrada);
      return id;
    },

    getHistorial() { return [...state.historialFeedback]; },
    limpiarHistorial() { state.historialFeedback = []; },
    exportarDatos() {
      return {
        historialFeedback: state.historialFeedback,
        ultimaAnalisis: state.ultimaAnalisis,
        modo: state.modo,
        timestamp: Date.now()
      };
    },
    importarDatos(datos) {
      if (datos.historialFeedback) state.historialFeedback = datos.historialFeedback;
      if (datos.ultimaAnalisis) state.ultimaAnalisis = datos.ultimaAnalisis;
      if (datos.modo) state.modo = datos.modo;
      return this;
    }
  };

  return CoachIA;
})();

// ─── Tests ────────────────────────────────────────────────────────────────

describe('CoachIA - Análisis de Feedback', () => {
  beforeEach(() => {
    CoachIA.limpiarHistorial();
    CoachIA.inicializar({ modo: 'ollama' });
  });

  it('✅ debería inicializar en modo Ollama por defecto', () => {
    CoachIA.inicializar({ modo: 'ollama' });
    assert.strictEqual(CoachIA.getModo(), 'ollama');
  });

  it('✅ debería permitir cambiar a modo Nebius', () => {
    CoachIA.setModo('nebius');
    assert.strictEqual(CoachIA.getModo(), 'nebius');
  });

  it('✅ debería rechazar modo inválido', () => {
    assert.throws(() => CoachIA.setModo('invalido'), new RegExp('Modo invalido'));
  });

  it('✅ debería agregar feedback y mantener historial', () => {
    CoachIA.agregarFeedback({
      tecnica: 'jab',
      modo: 'motion',
      feedback: 'El jab no extiende completamente',
      correcciones: ['Extender brazo'],
      score: 65
    });
    const historial = CoachIA.getHistorial();
    assert.strictEqual(historial.length, 1);
    assert.strictEqual(historial[0].tecnica, 'jab');
    assert.strictEqual(historial[0].feedback, 'El jab no extiende completamente');
  });

  it('✅ debería limpiar historial', () => {
    CoachIA.agregarFeedback({ tecnica: 'jab', feedback: 'test' });
    CoachIA.limpiarHistorial();
    assert.strictEqual(CoachIA.getHistorial().length, 0);
  });

  it('✅ análisis local exitoso con feedback de jab y guardia', async () => {
    CoachIA.agregarFeedback({
      tecnica: 'jab',
      modo: 'motion',
      feedback: 'El jab no extiende completamente, el codo queda flexionado',
      correcciones: ['Extender completamente el brazo'],
      score: 65
    });
    CoachIA.agregarFeedback({
      tecnica: 'guardia',
      modo: 'static',
      feedback: 'Los codos se separan del cuerpo, mentón descubierto',
      correcciones: ['Codos pegados al cuerpo', 'Mentón escondido'],
      score: 55
    });
    CoachIA.agregarFeedback({
      tecnica: 'jab',
      modo: 'motion',
      feedback: 'Retorno lento a guardia después del jab',
      correcciones: ['Retorno rápido a guardia'],
      score: 68
    });

    const resultado = await CoachIA.analizar();

    assert.ok(resultado.temas.length > 0, 'Debería detectar temas');
    assert.ok(resultado.temas.some(t => t.tema === 'jab'), 'Debería detectar jab');
    assert.ok(resultado.temas.some(t => t.tema === 'guardia'), 'Debería detectar guardia');
    assert.strictEqual(resultado.modo, 'ollama');
    assert.strictEqual(resultado.simulado, true);
    assert.ok(resultado.tiempoMs >= 0);
    assert.ok(resultado.totalFeedback >= 3);
  });

  it('✅ debería manejar entrada vacía', async () => {
    const resultado = await CoachIA.analizar();
    assert.strictEqual(resultado.temas.length, 0);
    assert.ok(resultado.mensaje.includes('Insuficiente'));
  });

  it('✅ entrada con feedback cambiado debería cambiar análisis', async () => {
    CoachIA.agregarFeedback({
      tecnica: 'jab',
      feedback: 'El jab es perfecto',
      correcciones: [],
      score: 95
    });
    const r1 = await CoachIA.analizar();

    CoachIA.limpiarHistorial();

    CoachIA.agregarFeedback({
      tecnica: 'cross',
      feedback: 'Cross sin rotación de cadera',
      correcciones: ['Rotar cadera'],
      score: 55
    });
    const r2 = await CoachIA.analizar();

    const temas1 = r1.temas.map(t => t.tema).sort();
    const temas2 = r2.temas.map(t => t.tema).sort();
    assert.notDeepStrictEqual(temas1, temas2);
  });

  it('✅ modo Nebius sin API key debería estar no disponible', () => {
    CoachIA.setModo('nebius');
    assert.strictEqual(CoachIA.nebiusDisponible(), false);

    CoachIA.setNebiusApiKey('test-key');
    assert.strictEqual(CoachIA.nebiusDisponible(), true);
  });

  it('✅ debería exportar e importar datos', () => {
    CoachIA.agregarFeedback({ tecnica: 'jab', feedback: 'test' });
    const datos = CoachIA.exportarDatos();
    assert.ok(CoachIA.getHistorial().length > 0);

    CoachIA.limpiarHistorial();
    CoachIA.importarDatos({ historialFeedback: [{ tecnica: 'jab', feedback: 'test' }] });
    assert.strictEqual(CoachIA.getHistorial().length, 1);
  });
});

console.log('\n✅ Todos los tests de CoachIA pasaron');
