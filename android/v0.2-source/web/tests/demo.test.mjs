import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleReference,cameraErrorMessage,focusJoint} from '../src/demo.mjs';
import {validReference,validateImport,matchPhase} from '../src/motion.mjs';

test('sample reference passes the same validation as captured ones',()=>{
 const r=sampleReference();
 assert.ok(validReference(r));
 assert.equal(r.reviewed,false);
 assert.ok(validateImport({schema:'kiai-reference-v1',reference:r}));
});
test('sample reference matches itself at full similarity',()=>{
 const r=sampleReference(),f=r.frames[10];
 assert.equal(matchPhase(r.frames,f.values,10,f.t).score,100);
});
test('camera errors become actionable messages',()=>{
 assert.match(cameraErrorMessage({name:'NotAllowedError'}),/Permiso/);
 assert.match(cameraErrorMessage({name:'NotFoundError'}),/No se encontró/);
 assert.match(cameraErrorMessage({name:'NotReadableError'}),/en uso/);
 assert.match(cameraErrorMessage(new Error('Failed to fetch')),/modelo/);
 assert.match(cameraErrorMessage(undefined),/No se pudo iniciar/);
});
test('focus joint picks the most frequent deviation',()=>{
 assert.equal(focusJoint([0,0,0,5,1,0,0,0]),'Codo derecho');
 assert.equal(focusJoint([0,0,0,0,0,0,0,0]),null);
});
