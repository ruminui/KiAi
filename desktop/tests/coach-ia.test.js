const {test,beforeEach} = require('node:test');
const assert = require('node:assert/strict');
const coach = require('../app/coach-ia.js');
const sample = (tecnica='guardia', score=70) => ({
  tecnica,score,feedback:'Diferencia sostenida',correcciones:['Revisar el codo respecto a la referencia.']
});
beforeEach(()=>coach.limpiarHistorial());
test('actual Coach: real analysis no longer throws',async()=>{
  coach.agregarFeedback(sample());
  const r=await coach.analizar();
  assert.equal(r.modo,'local'); assert.equal(r.totalFeedback,1);
  assert.equal(r.temas[0].tema,'guardia');assert.equal(r.temas[0].frecuencia,1);
});
test('empty result has reliable metadata',async()=>{
  const r=await coach.analizar();
  assert.deepEqual(r.temas,[]);assert.equal(r.totalFeedback,0);assert.ok(Number.isFinite(r.tiempoMs));
});
test('counts sessions, not repeated keywords', async()=>{
  coach.agregarFeedback({...sample(),feedback:'guardia guardia guardia',correcciones:['guardia','guardia']});
  const r=await coach.analizar();assert.equal(r.temas[0].frecuencia,1);assert.deepEqual(r.temas[0].correcciones,['guardia']);
});
test('prioritizes frequent exercises',async()=>{
  coach.agregarFeedback(sample('jab'));coach.agregarFeedback(sample('guardia'));coach.agregarFeedback(sample('jab'));
  const r=await coach.analizar();assert.equal(r.temas[0].tema,'jab');assert.equal(r.temas[0].frecuencia,2);
});
test('no invented corrections for clean session',async()=>{
  assert.equal(coach.agregarFeedback({...sample(),correcciones:[]}),null);
  assert.equal((await coach.analizar()).totalFeedback,0);
});
test('zero score remains zero, invalid score becomes null',()=>{
  coach.agregarFeedback(sample('guardia',0));coach.agregarFeedback(sample('guardia',-1));
  assert.deepEqual(coach.getHistorial().map(x=>x.score),[0,null]);
});
test('does not accept cloud or browser credentials',async()=>{
  assert.throws(()=>coach.setModo('nebius'));assert.throws(()=>coach.setNebiusApiKey('test-not-a-real-key'));
  assert.equal(coach.nebiusDisponible(),false);
  const original=global.fetch;global.fetch=()=>{assert.fail('network must not be used');};
  try {coach.agregarFeedback(sample());await coach.analizar();} finally {global.fetch=original;}
  assert.equal(JSON.stringify(coach.exportarDatos()).includes('test-not-a-real-key'),false);
});
test('data from callers cannot mutate stored state',()=>{
  const item=sample();coach.agregarFeedback(item);item.correcciones.push('extra');
  const out=coach.getHistorial();out[0].correcciones.push('extra');
  assert.equal(coach.getHistorial()[0].correcciones.length,1);
});
test('rejects malformed import and normalizes valid history',()=>{
  assert.throws(()=>coach.importarDatos({}));
  coach.importarDatos({modo:'nebius',historialFeedback:[null,{feedback:'x'},sample()]});
  assert.equal(coach.getModo(),'local');assert.equal(coach.getHistorial().length,1);
});
test('clears last analysis on data change and wipe',async()=>{
  coach.agregarFeedback(sample());await coach.analizar();assert.ok(coach.getUltimoAnalisis());
  coach.agregarFeedback(sample());assert.equal(coach.getUltimoAnalisis(),null);
  await coach.analizar();coach.limpiarHistorial();assert.equal(coach.getUltimoAnalisis(),null);assert.equal(coach.getHistorial().length,0);
});
test('bounded feedback history and top five',async()=>{
  for(let i=0;i<1005;i++)coach.agregarFeedback(sample(['guardia','jab','cross','patada','bloqueo','postura'][i%6]));
  assert.equal(coach.getHistorial().length,1000);assert.equal((await coach.analizar()).temas.length,5);
});
