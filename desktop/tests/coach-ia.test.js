/**
 * Coach IA Tests — Tests del módulo REAL (no mock)
 * Tests: análisis local, agrupación por tema, priorización, export/import
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Importar el módulo REAL para testear
import CoachIA from '../app/coach-ia.js';

// Verificar que el módulo se cargó correctamente
console.log('[Test] CoachIA module loaded:', typeof CoachIA);

// ─── Tests ──────────────────────────────────────────────────────────────
describe('CoachIA - Análisis de Feedback (Módulo Real)', () => {
  beforeEach(() => {
    CoachIA.limpiarHistorial();
    CoachIA.inicializar({ modo: 'local' });
  });

  it('✅ debería inicializar en modo local por defecto', () => {
    CoachIA.inicializar({ modo: 'local' });
    assert.strictEqual(CoachIA.getModo(), 'local');
  });

  it('✅ debería ignorar modo inválido y usar solo local', () => {
    // El modo siempre es local, cualquier config se ignora sin error
    CoachIA.inicializar({ modo: 'nebius' });
    assert.strictEqual(CoachIA.getModo(), 'local');
    CoachIA.inicializar({ modo: 'cualquier-cosa' });
    assert.strictEqual(CoachIA.getModo(), 'local');
  });

  it('✅ debería reportar que modo local siempre disponible', () => {
    // En modo local, siempre está "disponible" (no requiere API key)
    assert.strictEqual(CoachIA.getModo(), 'local');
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

  it('✅ debería agrupar feedback por tema (guardia)', async () => {
    CoachIA.agregarFeedback({ tecnica: 'guardia', feedback: 'Baja la guardia, codos abiertos' });
    CoachIA.agregarFeedback({ tecnica: 'guardia', feedback: 'Mentón arriba, hombro expuesto' });
    const resultado = await CoachIA.analizar();
    assert.ok(resultado.temas.some(t => t.tema === 'guardia'));
    assert.ok(resultado.temas.find(t => t.tema === 'guardia').frecuencia >= 2);
  });

  it('✅ debería generar correcciones priorizadas (top 5)', async () => {
    CoachIA.agregarFeedback({ tecnica: 'jab', feedback: 'Jab corto, sin extensión' });
    CoachIA.agregarFeedback({ tecnica: 'cross', feedback: 'Cross sin rotación de cadera' });
    CoachIA.agregarFeedback({ tecnica: 'guardia', feedback: 'Guardia baja, codos separados' });
    CoachIA.agregarFeedback({ tecnica: 'patada', feedback: 'Patada sin equilibrio' });
    CoachIA.agregarFeedback({ tecnica: 'postura', feedback: 'Postura muy ancha' });
    CoachIA.agregarFeedback({ tecnica: 'movimiento', feedback: 'Pasos muy largos' });
    const resultado = await CoachIA.analizar();
    assert.ok(resultado.temas.length <= 5);
    resultado.temas.forEach((t, i) => assert.strictEqual(t.prioridad, i + 1));
  });

  it('✅ debería retornar "Insuficiente feedback" sin historial', async () => {
    const resultado = await CoachIA.analizar();
    assert.strictEqual(resultado.mensaje, 'Insuficiente feedback para analizar');
    assert.strictEqual(resultado.temas.length, 0);
    assert.strictEqual(resultado.modo, 'local');
  });

  it('✅ debería exportar e importar datos correctamente', () => {
    CoachIA.agregarFeedback({ tecnica: 'jab', feedback: 'Test' });
    const exportado = CoachIA.exportarDatos();
    assert.strictEqual(exportado.historialFeedback.length, 1);
    assert.strictEqual(exportado.modo, 'local');

    CoachIA.limpiarHistorial();
    assert.strictEqual(CoachIA.getHistorial().length, 0);

    CoachIA.importarDatos(exportado);
    assert.strictEqual(CoachIA.getHistorial().length, 1);
    assert.strictEqual(CoachIA.getModo(), 'local');
  });

  it('✅ análisis local debería detectar severidad por palabras clave', async () => {
    CoachIA.agregarFeedback({
      tecnica: 'guardia',
      feedback: 'Error crítico en la guardia, codos abiertos peligroso'
    });
    const resultado = await CoachIA.analizar();
    const guardia = resultado.temas.find(t => t.tema === 'guardia');
    assert.ok(guardia);
    assert.ok(['critica', 'alta'].includes(guardia.severidad));
  });

  it('✅ debería limitar a top 5 temas', async () => {
    // Agregar feedback para 7 temas distintos
    const temas = ['guardia', 'jab', 'cross', 'patada', 'bloqueo', 'postura', 'movimiento'];
    temas.forEach(t => CoachIA.agregarFeedback({ tecnica: t, feedback: `${t} necesita mejora` }));
    const resultado = await CoachIA.analizar();
    assert.ok(resultado.temas.length <= 5);
  });

  it('✅ modo siempre local, ignorando config externa', async () => {
    CoachIA.inicializar({ modo: 'nebius', nebiusApiKey: 'fake-key' });
    assert.strictEqual(CoachIA.getModo(), 'local');
    const resultado = await CoachIA.analizar();
    assert.strictEqual(resultado.modo, 'local');
  });
});

console.log('\n✅ CoachIA real module tests loaded');