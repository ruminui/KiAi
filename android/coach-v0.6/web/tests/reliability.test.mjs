import test from 'node:test';import assert from 'node:assert/strict';import {EXERCISES,trackingReady,inFrame,sessionState,observeHold,finishCycle,guideFeedback,guideAngles} from '../src/guide.mjs';
const full=()=>Array.from({length:33},()=>({x:.5,y:.5,visibility:1}));
test('front view rejects invisible hands',()=>{let lm=full();lm[15].visibility=.2;assert.equal(trackingReady(EXERCISES[0],lm),false)});
test('profile requires a coherent visible side',()=>{let lm=full();lm[15].visibility=.2;lm[26].visibility=.2;assert.equal(trackingReady(EXERCISES[4],lm),false);lm[26].visibility=1;assert.equal(trackingReady(EXERCISES[4],lm),true)});
test('frame bounds reject offscreen or nonfinite points',()=>{let lm=full();lm[0].x=NaN;assert.equal(inFrame(lm,0),false);lm[0].x=1.1;assert.equal(inFrame(lm,0),false)});
test('fragmented matches do not qualify',()=>{let s=sessionState();for(let k=0;k<3;k++){for(let i=0;i<5;i++)observeHold(s,100,true);observeHold(s,100,false)}finishCycle(s);assert.equal(s.observed,1);assert.equal(s.matched,0)});
test('one sustained match remains recorded',()=>{let s=sessionState();for(let i=0;i<11;i++)observeHold(s,100,true);observeHold(s,100,false);finishCycle(s);assert.equal(s.matched,1)});
test('front exercises require every requested angle',()=>{let e=EXERCISES[3],a=guideAngles(e.poses[1]),b=[...a];b[0]=null;assert.equal(guideFeedback(e,a,b),null)});
test('profile angles cannot mix different sides',()=>{let e=EXERCISES[4],a=guideAngles(e.poses[1]),b=a.map(()=>null);b[0]=a[0];b[3]=a[3];assert.equal(guideFeedback(e,a,b),null);b[2]=a[2];assert.ok(guideFeedback(e,a,b))});
