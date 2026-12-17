/**
 * Coach IA Panel — Agrupa feedback de sesiones por tema y genera lista priorizada de correcciones.
 * Soporta modo Ollama (offline, $0) por defecto y modo Nebius (cloud) opcional.
 * 
 * @module CoachIA
 */

(function(root) {
'use strict';

// ─── Configuración ─────────────────────────────────────────────────────────
const NEBIUS_API_URL = 'https://api.tokenfactory.nebius.com/v1/chat/completions';
const NEBIUS_MODEL_ID = 'meta-llama/Meta-Llama-3.1-70B-Instruct'; // Modelo por defecto

// Prompt del sistema para el Coach IA
const SYSTEM_PROMPT = `Sos Coach IA de KiAi. Analizás feedback de sesiones de boxeo (jab, cross, guardia, etc.) 
y generás una lista PRIORIZADA de correcciones agrupadas por tema.

REGLAS ESTRICTAS:
1. Agrupá feedback por TEMA: guardia, jab, cross, patada, bloqueo, postura, movimiento, equilibrio, timing.
2. Priorizá por: FRECUENCIA (cuántas veces aparece) × SEVERIDAD (crítico/alto/medio/bajo).
3. Formato de salida: JSON válido con estructura {tema: {frecuencia, severidad, correcciones: [], prioridad}}.
4. Máximo 5 temas en la lista final.
5. Correcciones: accionables, específicas, < 20 palabras cada una.
5. NO inventes datos. Usá SOLO el feedback proporcionado.
6. Si no hay feedback suficiente, devolvé {temas: [], mensaje: "Insuficiente feedback"}.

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
  modo: 'ollama', // 'ollama' (offline, $0) | 'nebius' (cloud)
  nebiusApiKey: null,
  historialFeedback: [],
  ultimaAnalisis: null,
  modoNebiusActivo: false
};

// ─── Utilidades ────────────────────────────────────────────────────────────
function now() { return Date.now(); }
function generarId() { return 'fb_' + now() + '_' + Math.random().toString(36).substr(2, 9); }

// ─── API Pública ───────────────────────────────────────────────────────────
const CoachIA = {
  // Inicializar el Coach IA
  inicializar(config = {}) {
    if (config.modo) coachIAState.modo = config.modo;
    if (config.nebiusApiKey) coachIAState.nebiusApiKey = config.nebiusApiKey;
    coachIAState.modoNebiusActivo = (coachIAState.modo === 'nebius');
    console.log('[CoachIA] Inicializado en modo:', coachIAState.modo);
    return this;
  },

  // Cambiar modo (ollama/nebius)
  setModo(modo) {
    if (!['ollama', 'nebius'].includes(modo)) {
      throw new Error('Modo inválido: debe ser "ollama" o "nebius"');
    }
    coachIAState.modo = modo;
    coachIAState.modoNebiusActivo = (modo === 'nebius');
    console.log('[CoachIA] Modo cambiado a:', modo);
    this.notificarCambioModo();
    return this;
  },

  // Obtener modo actual
  getModo() {
    return coachIAState.modo;
  },

  // Verificar si modo Nebius está disponible
  nebiusDisponible() {
    return coachIAState.modoNebiusActivo && coachIAState.nebiusApiKey;
  },

  // Configurar API key de Nebius
  setNebiusApiKey(apiKey) {
    coachIAState.nebiusApiKey = apiKey;
    coachIAState.modoNebiusActivo = true;
    coachIAState.modo = 'nebius';
    console.log('[CoachIA] Nebius API Key configurada');
    this.notificarCambioModo();
    return this;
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

  // Analizar feedback y generar lista priorizada
  async analizar() {
    if (coachIAState.historialFeedback.length === 0) {
      return { 
        temas: [], 
        mensaje: 'Insuficiente feedback para analizar',
        modo: coachIAState.modo,
        timestamp: now()
      };
    }

    const inicio = performance.now();
    let resultado;

    try {
      if (coachIAState.modo === 'nebius' && coachIAState.nebiusApiKey) {
        resultado = await this._analizarConNebius();
      } else {
        resultado = this._analizarLocal();
      }
    } catch (error) {
      console.error('[CoachIA] Error en análisis:', error);
      // Fallback a análisis local
      resultado = this._analizarLocal();
    }

    const tiempoMs = Math.round(performance.now() - inicio);
    resultado.tiempoMs = tiempoMs;
    resultado.modo = coachIAState.modo;
    resultado.timestamp = now();
    coachIAState.ultimaAnalisis = resultado;

    // Registrar en COSTOS.md si fue Nebius
    if (coachIAState.modo === 'nebius') {
      this._registrarCostoNebius(tiempoMs);
    }

    console.log('[CoachIA] Análisis completado en', tiempoMs, 'ms, modo:', coachIAState.modo);
    return resultado;
  },

  // Análisis local (simulado, basado en reglas)
  _analizarLocal() {
    const feedbacks = coachIAState.historialFeedback;
    const conteoTemas = {};
    const severidadPorTema = {};

    // Palabras clave por tema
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
          conteoTema[tema] = (conteoTema[tema] || 0) + count;
          // Determinar severidad basada en palabras
          if (texto.includes('crítico') || texto.includes('grave') || texto.includes('peligroso')) {
            severidadPorTema[tema] = 'critica';
          } else if (texto.includes('importante') || texto.includes('necesario')) {
            severidadPorTema[tema] = severidadPorTema[tema] !== 'critica' ? 'alta' : 'critica';
          } else if (texto.includes('mejorar') || texto.includes('ajustar')) {
            severidadPorTema[tema] = severidadPorTema[tema] || 'media';
          } else {
            severidadPorTema[tema] = severidadPorTema[tema] || 'baja';
          }
        }
      });
    });

    // Generar correcciones por tema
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

    // Construir resultado
    const temas = Object.entries(conteoTema)
      .sort((a, b) => b[1] - a[1]) // Ordenar por frecuencia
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

  // Análisis con Nebius API
  async _analizarConNebius() {
    const feedbacks = coachIAState.historialFeedback.slice(-50); // Últimos 50
    const feedbackText = feedbacks.map(fb => 
      `[${fb.tecnica}/${fb.modo}] ${fb.feedback} ${(fb.correcciones || []).join('; ')}`
    ).join('\n---\n');

    const response = await fetch(NEBIUS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${coachIAState.nebiusApiKey}`
      },
      body: JSON.stringify({
        model: NEBIUS_MODEL_ID,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `Analizá este feedback de sesiones de KiAi:\n${feedbackText}` }
        ],
        temperature: 0.3,
        max_tokens: 1500,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Nebius API error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('Respuesta vacía de Nebius');
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      throw new Error('Respuesta de Nebius no es JSON válido: ' + content);
    }

    // Validar estructura
    if (!parsed.temas || !Array.isArray(parsed.temas)) {
      throw new Error('Estructura de respuesta inválida');
    }

    // Agregar metadatos
    return {
      ...parsed,
      modelo: NEBIUS_MODEL_ID,
      simulado: false
    };
  },

  // Registrar costo de Nebius en COSTOS.md
  _registrarCostoNebius(tiempoMs) {
    const entrada = {
      fecha: new Date().toISOString().split('T')[0],
      modelo: NEBIUS_MODEL_ID,
      tokensEstimados: Math.round(coachIAState.historialFeedback.length * 50), // Estimación
      tiempoMs,
      costoEstimadoUSD: 0.00, // Nebius Token Factory pricing variable
      tarea: 'Coach IA análisis feedback'
    };
    console.log('[CoachIA] Costo Nebius registrado:', entrada);
    // Nota: La escritura real en COSTOS.md se hace manualmente o via script externo
    return entrada;
  },

  // Obtener último análisis
  getUltimoAnalisis() {
    return coachIAState.ultimaAnalisis ? {...coachIAState.ultimaAnalisis} : null;
  },

  // Callback para notificar cambio de modo (para UI)
  onModoChange: null,
  notificarCambioModo() {
    if (this.onModoChange) this.onModoChange(coachIAState.modo);
  },

  // Exportar datos para backup
  exportarDatos() {
    return {
      historialFeedback: coachIAState.historialFeedback,
      ultimaAnalisis: coachIAState.ultimaAnalisis,
      modo: coachIAState.modo,
      timestamp: now()
    };
  },

  // Importar datos de backup
  importarDatos(datos) {
    if (datos.historialFeedback) coachIAState.historialFeedback = datos.historialFeedback;
    if (datos.ultimaAnalisis) coachIAState.ultimaAnalisis = datos.ultimaAnalisis;
    if (datos.modo) coachIAState.modo = datos.modo;
    console.log('[CoachIA] Datos importados');
    return this;
  }
};

// Exportar
if (typeof module !== 'undefined') module.exports = CoachIA;
else root.CoachIA = CoachIA;

})(globalThis);
