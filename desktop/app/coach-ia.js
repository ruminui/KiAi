/**
 * Coach IA Panel — Agrupa feedback de sesiones por tema y genera lista priorizada de correcciones.
 * 100% LOCAL (offline, $0) — Sin llamadas externas, sin API keys, sin modelos remotos.
 * 
 * @module CoachIA
 */

(function(root) {
'use strict';

// ─── Configuración ─────────────────────────────────────────────────────────
// Prompt del sistema para el Coach IA (solo referencia documental)
const SYSTEM_PROMPT = `Sos Coach IA de KiAi. Analizás feedback de sesiones de boxeo (jab, cross, guardia, etc.) 
y generás una lista PRIORIZADA de correcciones agrupadas por tema.

REGLAS ESTRICTAS:
1. Agrupá feedback por TEMA: guardia, jab, cross, patada, bloqueo, postura, movimiento, equilibrio, timing.
2. Priorizá por: FRECUENCIA (cuántas veces aparece) × SEVERIDAD (crítico/alto/medio/bajo).
3. Formato de salida: JSON válido con estructura {tema: {frecuencia, severidad, correcciones: [], prioridad}}.
4. Máximo 5 temas en la lista final.
5. Correcciones: accionables, específicas, < 20 palabras cada una.
6. NO inventes datos. Usá SOLO el feedback proporcionado.
7. Si no hay feedback suficiente, devolvé {temas: [], mensaje: "Insuficiente feedback"}.

EJEMPLO SALIDA:
{
  "temas": [
    {"tema": "guardia", "frecuencia": 8, "severidad": "alta", "correcciones": ["Mantené codos pegados al cuerpo", "Mentón escondido tras el hombro"], "prioridad": 1},
    {"tema": "jab", "frecuencia": 5, "severidad": "media", "correcciones": ["Extensión completa del brazo", "Retorno rápido a guardia"], "prioridad": 2}
  ],
  "resumen": "Prioridad en guardia: 8 menciones, severidad alta"
}`;

// ─── Estado del módulo ─────────────────────────────────────────────────────
let coachIAState = {
  // MODO FIJO: 'local' (offline, $0). No hay modo nebius/externo.
  modo: 'local',
  historialFeedback: [],
  ultimaAnalisis: null
};

// ─── Utilidades ────────────────────────────────────────────────────────────
function now() { return Date.now(); }
function generarId() { return 'fb_' + now() + '_' + Math.random().toString(36).substr(2, 9); }

// ─── API Pública ───────────────────────────────────────────────────────────
const CoachIA = {
  // Inicializar el Coach IA (solo modo local)
  inicializar(config = {}) {
    coachIAState.modo = 'local';
    console.log('[CoachIA] Inicializado en modo LOCAL (offline, $0)');
    return this;
  },

  // Modo siempre local
  getModo() {
    return 'local';
  },

  // Agregar feedback de una sesión
  agregarFeedback(feedback) {
    const entrada = {
      id: generarId(),
      timestamp: now(),
      tecnica: feedback.tecnica || 'desconocida',
      modo: feedback.modo || 'static',
      feedback: feedback.feedback || '',
      correcciones: feedback.correcciones || [],
      score: feedback.score || null,
      fuente: feedback.fuente || 'sesion'
    };
    coachIAState.historialFeedback.push(entrada);
    // Mantener solo últimos 1000 entradas
    if (coachIAState.historialFeedback.length > 1000) {
      coachIAState.historialFeedback = coachIAState.historialFeedback.slice(-1000);
    }
    console.log('[CoachIA] Feedback agregado:', entrada.id);
    return entrada.id;
  },

  // Obtener todo el historial
  getHistorial() {
    return [...coachIAState.historialFeedback];
  },

  // Limpiar historial
  limpiarHistorial() {
    coachIAState.historialFeedback = [];
    console.log('[CoachIA] Historial limpiado');
  },

  // Analizar feedback y generar lista priorizada (100% LOCAL)
  async analizar() {
    if (coachIAState.historialFeedback.length === 0) {
      return { 
        temas: [], 
        mensaje: 'Insuficiente feedback para analizar',
        modo: 'local',
        timestamp: now()
      };
    }

    const inicio = performance.now();
    const resultado = this._analizarLocal();
    const tiempoMs = Math.round(performance.now() - inicio);
    resultado.tiempoMs = tiempoMs;
    resultado.modo = 'local';
    resultado.timestamp = now();
    coachIAState.ultimaAnalisis = resultado;

    console.log('[CoachIA] Análisis local completado en', tiempoMs, 'ms');
    return resultado;
  },

  // Análisis local basado en reglas (sin modelos externos)
  _analizarLocal() {
    const feedbacks = coachIAState.historialFeedback;
    const conteoTemas = {};
    const severidadPorTema = {};

    // Palabras clave por tema (boxeo)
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

    // Contar menciones por tema
    feedbacks.forEach(fb => {
      const texto = (fb.feedback + ' ' + (fb.correcciones || []).join(' ')).toLowerCase();
      Object.entries(palabrasClave).forEach(([tema, keywords]) => {
        const count = keywords.reduce((acc, kw) => acc + (texto.split(kw).length - 1), 0);
        if (count > 0) {
          conteoTemas[tema] = (conteoTemas[tema] || 0) + count;
          // Determinar severidad basada en palabras clave del feedback
          if (texto.includes('crítico') || texto.includes('grave') || texto.includes('peligroso')) {
            severidadPorTema[tema] = 'critica';
          } else if (texto.includes('importante') || texto.includes('necesario') || texto.includes('error')) {
            severidadPorTema[tema] = severidadPorTema[tema] !== 'critica' ? 'alta' : 'critica';
          } else if (texto.includes('mejorar') || texto.includes('ajustar') || texto.includes('corregir')) {
            severidadPorTema[tema] = severidadPorTema[tema] || 'media';
          } else {
            severidadPorTema[tema] = severidadPorTema[tema] || 'baja';
          }
        }
      });
    });

    // Correcciones canónicas por tema (reglas de boxeo)
    const correccionesPorTema = {
      guardia: ['Mantené codos pegados al cuerpo', 'Mentón escondido tras el hombro', 'Hombros relajados, no subidos'],
      jab: ['Extensión completa del brazo', 'Retorno rápido a guardia', 'Rotación de hombro al lanzar'],
      cross: ['Rotación de cadera completa', 'Pivote del pie trasero', 'Línea recta del puño'],
      patada: ['Equilibrio en pierna base', 'Cámara de la pierna', 'Retorno controlado'],
      bloqueo: ['Bloqueo temprano', 'Antebrazo rotado', 'No extender el brazo'],
      postura: ['Pies al ancho de hombros', 'Rodillas flexionadas', 'Peso centrado'],
      movimiento: ['Pasos cortos y rápidos', 'Mantené la guardia al moverte', 'Cambio de peso fluido'],
      equilibrio: ['Centro de gravedad bajo', 'Mirada fija en objetivo', 'Core activado'],
      timing: ['Jab-cross sin pausa', 'Respiración sincronizada', 'Ritmo constante']
    };

    // Construir resultado priorizado
    const temas = Object.entries(conteoTemas)
      .sort((a, b) => b[1] - a[1]) // Ordenar por frecuencia descendente
      .slice(0, 5) // Top 5
      .map(([tema, frecuencia], idx) => {
        const severidad = severidadPorTema[tema] || 'baja';
        const prioridad = idx + 1;
        return {
          tema,
          frecuencia,
          severidad,
          correcciones: correccionesPorTema[tema] || ['Revisar técnica con instructor'],
          prioridad
        };
      });

    const totalFeedback = coachIAState.historialFeedback.length;
    const temasConData = temas.filter(t => t.frecuencia > 0);

    return {
      temas: temasConData,
      resumen: temasConData.length > 0 
        ? `Top: ${temasConData[0]?.tema} (${temasConData[0]?.frecuencia} menciones, ${temasConData[0]?.severidad})`
        : 'Sin temas detectados',
      totalFeedback,
      simulado: true,
      mensaje: temasConData.length === 0 ? 'Insuficiente feedback para análisis local' : null
    };
  },

  // Obtener último análisis
  getUltimoAnalisis() {
    return coachIAState.ultimaAnalisis ? {...coachIAState.ultimaAnalisis} : null;
  },

  // Callback para notificar cambio de modo (para UI)
  onModoChange: null,
  notificarCambioModo() {
    if (this.onModoChange) this.onModoChange('local');
  },

  // Exportar datos para backup
  exportarDatos() {
    return {
      historialFeedback: coachIAState.historialFeedback,
      ultimaAnalisis: coachIAState.ultimaAnalisis,
      modo: 'local',
      timestamp: now()
    };
  },

  // Importar datos de backup
  importarDatos(datos) {
    if (datos.historialFeedback) coachIAState.historialFeedback = datos.historialFeedback;
    if (datos.ultimaAnalisis) coachIAState.ultimaAnalisis = datos.ultimaAnalisis;
    coachIAState.modo = 'local';
    console.log('[CoachIA] Datos importados');
    return this;
  }
};

// Exportar
if (typeof module !== 'undefined') module.exports = CoachIA;
else root.CoachIA = CoachIA;

})(globalThis);