import test from 'node:test';import assert from 'node:assert/strict';
import {EXERCISES,guideAt,guideAngles,guideFeedback} from '../src/guide.mjs';
import {lateralBaseWidth,sequenceState,observeSequence,sequenceResult} from '../src/progress.mjs';
const ex=EXERCISES.find(e=>e.id==='base');
function landmarks(pose,scale=.01){const world=Array(33).fill(null),lm=Array(33).fill(null);for(const [i,[x,y]] of Object.entries(pose)){world[i]={x:x*scale,y:y*scale,z:0};lm[i]={x:x/320,y:y/222,visibility:1};}return {world,lm}}
function sample(pose){let {world,lm}=landmarks(pose);return lateralBaseWidth(world,lm)}
function run(mode='normal'){const s=sequenceState();for(let t=0;t<8000;t+=100){const g=guideAt(ex,t),expected=guideAngles(g.pose);let width=sample(g.pose);if(mode==='static')width=sample(ex.poses[1]);if(mode==='no-return'&&t>=6000)width=sample(ex.poses[1]);if(mode==='missing'&&g.phase===2)width=null;if(mode==='brief-missing'&&t===2200)width=null;if(mode==='narrow')width=.8;observeSequence(s,{phase:g.phase,elapsed:t,actual:expected,expected,baseWidth:width,ok:!guideFeedback(ex,expected,expected).bad.length});}return sequenceResult(s,guideAngles(ex.poses[0]),guideAngles(ex.poses[1]),ex.joints,{base:true})}
test('base guide opens and returns with measurable lateral motion',()=>assert.deepEqual(run(),{observed:true,matched:true,motionEvidence:true}));
test('constant wide stance cannot count as dynamic base',()=>assert.equal(run('static').matched,false));
test('no return cannot count as complete base',()=>assert.equal(run('no-return').matched,false));
test('missing width at peak blocks match',()=>assert.equal(run('missing').matched,false));
test('narrow stance cannot count even with perfect angles',()=>assert.equal(run('narrow').matched,false));
test('width is scale invariant',()=>{let a=landmarks(ex.poses[1]),b=landmarks(ex.poses[1],.02);assert.ok(Math.abs(lateralBaseWidth(a.world,a.lm)-lateralBaseWidth(b.world,b.lm))<1e-9)});
test('depth movement does not inflate lateral width',()=>{let {world,lm}=landmarks(ex.poses[0]);const before=lateralBaseWidth(world,lm);world[27].z+=2;assert.equal(lateralBaseWidth(world,lm),before)});
test('crossed ankles rejected',()=>{let {world,lm}=landmarks(ex.poses[0]);[world[27],world[28]]=[world[28],world[27]];assert.equal(lateralBaseWidth(world,lm),null)});
test('occlusion and offscreen landmarks rejected',()=>{let {world,lm}=landmarks(ex.poses[0]);lm[27].visibility=.5;assert.equal(lateralBaseWidth(world,lm),null);lm[27].visibility=1;lm[27].x=1;assert.equal(lateralBaseWidth(world,lm),null)});
test('degenerate shoulder axis and nonfinite geometry rejected',()=>{let {world,lm}=landmarks(ex.poses[0]);world[11]={...world[12]};assert.equal(lateralBaseWidth(world,lm),null);world[11].x=Infinity;assert.equal(lateralBaseWidth(world,lm),null)});

test('brief loss of width prevents complete sequence credit',()=>assert.equal(run('brief-missing').observed,false));
