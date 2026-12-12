import test from 'node:test';import assert from 'node:assert/strict';
import {EXERCISES} from '../src/guide.mjs';
import {postureAssessment,profileRecovery,postureSample,postureState,recordPosture,postureResult,POSTURE_MS} from '../src/posture.mjs';
function input(ex){const world=Array(33).fill(null),lm=Array(33).fill(null);for(const [i,[x,y]] of Object.entries(ex.poses[1])){world[i]={x:x/100,y:y/100,z:0};lm[i]={x:x/320,y:y/222,visibility:1}}return{world,lm}}
const frame=(delta=0,side='front')=>({side,checks:[{key:'a',label:'Codo izquierdo',kind:'bend',delta,limit:24}]});
function run(fn){const s=postureState();for(let t=0;t<=POSTURE_MS;t+=100)recordPosture(s,t,fn(t));return postureResult(s)}
test('all five schematic target poses yield correct measurable checks',()=>{for(const ex of EXERCISES){const {world,lm}=input(ex),sample=postureSample(ex,world,lm);assert.ok(sample,ex.id);assert.equal(run(()=>sample).status,'matched',ex.id)}});
test('right profile locks the selected side',()=>{const ex=EXERCISES[4],{world,lm}=input(ex);assert.equal(postureSample(ex,world,lm,'right').side,'right');lm[16].visibility=0;assert.equal(postureSample(ex,world,lm,'right'),null)});
test('hidden required landmark makes posture unobservable',()=>{const ex=EXERCISES[0],{world,lm}=input(ex);lm[15].visibility=.2;assert.equal(postureSample(ex,world,lm),null)});
test('guard evaluates both hands individually',()=>{const ex=EXERCISES[0],{world,lm}=input(ex);world[15].y+=1;const s=postureSample(ex,world,lm);assert.ok(s.checks.find(c=>c.key==='hand-15').delta>0);assert.equal(s.checks.find(c=>c.key==='hand-16').delta,0);assert.ok(run(()=>s).corrections.some(c=>/mano izquierda/.test(c)))});
test('narrow stance asks for lateral foot separation',()=>{const ex=EXERCISES[1],{world,lm}=input(ex);world[27].x=world[28].x+.2;const s=postureSample(ex,world,lm);assert.ok(s);assert.ok(run(()=>s).corrections.some(c=>/pies/.test(c)))});
test('matching posture gives explicit positive result',()=>{const r=run(()=>frame());assert.equal(r.status,'matched');assert.equal(r.match,1);assert.deepEqual(r.good,['Codo izquierdo'])});
test('extended elbow prompts flexion',()=>{const r=run(()=>frame(40));assert.equal(r.status,'adjust');assert.match(r.corrections[0],/flexioná/)});
test('flexed elbow prompts extension',()=>{const r=run(()=>frame(-40));assert.match(r.corrections[0],/extendé/)});
test('opposite errors are not averaged away',()=>{const r=run(t=>frame(t%200?40:-40));assert.equal(r.status,'adjust');assert.match(r.corrections[0],/estable/)});
test('insufficient coverage cannot be scored',()=>{const r=run(t=>t<5000?frame():null);assert.equal(r.status,'insufficient');assert.equal(r.match,null)});
test('long frame gaps cannot create fake coverage',()=>{const s=postureState();for(let t=0;t<=8000;t+=1000)recordPosture(s,t,frame());assert.equal(postureResult(s).coverage,0)});
test('invalid intervening frame is not credited',()=>{const s=postureState();recordPosture(s,0,frame());recordPosture(s,100,null);recordPosture(s,200,frame());assert.equal(s.validMs,0)});
test('changing anatomical side cannot create a positive score',()=>{const r=run(t=>frame(0,t<3000?'left':'right'));assert.equal(r.status,'insufficient')});
test('brief good pose at end does not erase earlier error',()=>{const r=run(t=>frame(t<6000?40:0));assert.equal(r.status,'adjust');assert.ok(r.match<.3)});
test('nonmonotonic and outside-window timestamps ignored',()=>{const s=postureState();recordPosture(s,100,frame());recordPosture(s,90,frame());recordPosture(s,9000,frame());assert.equal(s.frames,2)});
test('no measurement gives no verdict',()=>assert.equal(postureResult(postureState()).status,'insufficient'));

test('guard needs no hips or legs',()=>{const ex=EXERCISES[0],{world,lm}=input(ex);for(const i of [23,24,25,26,27,28]){world[i]=null;lm[i]=null;}assert.equal(run(()=>postureSample(ex,world,lm)).status,'matched')});
test('missing relevant point gets specific reason',()=>{const ex=EXERCISES[0],{world,lm}=input(ex);lm[15]=null;assert.match(postureAssessment(ex,world,lm).reason,/mano izquierda/)});
test('missing 3D measurements distinguished from absent person',()=>{const ex=EXERCISES[0],{lm}=input(ex);assert.match(postureAssessment(ex,[],lm).reason,/3D/);assert.match(postureAssessment(ex,[],[]).reason,/persona/)});
test('slower 400ms inference accrues eight valid seconds',()=>{const s=postureState();for(let t=0;t<=8000;t+=400)recordPosture(s,t,frame());assert.equal(postureResult(s).status,'matched')});
test('missing intervals pause measured time and resume within deadline',()=>{const s=postureState();for(let t=0;t<=16000;t+=200)recordPosture(s,t,t>=2000&&t<8000?null:frame());assert.equal(s.validMs,8000);assert.equal(postureResult(s).status,'matched')});
test('very slow cadence fails closed and exposes gap count',()=>{const s=postureState();for(let t=0;t<=10000;t+=1000)recordPosture(s,t,frame());assert.equal(s.gaps,10);assert.equal(postureResult(s).status,'insufficient')});

test('live confirmation requires consecutive matching samples, resets on loss',()=>{const s=postureState();for(let t=0;t<=600;t+=100)recordPosture(s,t,frame());assert.equal(s.liveMatchMs,600);recordPosture(s,700,null);assert.equal(s.liveMatchMs,0);recordPosture(s,800,frame());assert.equal(s.liveMatchMs,0)});

test('profile initially selects the more visible coherent side',()=>{const ex=EXERCISES[4],{world,lm}=input(ex);for(const i of [11,13,15,23])lm[i].visibility=.7;assert.equal(postureAssessment(ex,world,lm).sample.side,'right');assert.equal(postureAssessment(ex,world,lm,'left').sample.side,'left')});
test('alternate profile needs uninterrupted 1.5s before restarting',()=>{let p=null;for(let now=0;now<=1500;now+=300){const r=profileRecovery(p,now,'left','right',20000,0);p=r.pending;assert.equal(r.restart,now===1500)}});
test('alternate recovery cannot bridge slow gaps or reuse deadline',()=>{let p=profileRecovery(null,0,'left','right',20000,0).pending;assert.equal(profileRecovery(p,1600,'left','right',20000,0).restart,false);assert.equal(profileRecovery(p,300,'left','right',9000,0).pending,null);assert.equal(profileRecovery(p,300,'left','right',20000,1).pending,null)});
