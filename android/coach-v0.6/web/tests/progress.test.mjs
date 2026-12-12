import test from 'node:test';import assert from 'node:assert/strict';
import {sequenceState,observeSequence,sequenceResult,readHistory,saveHistory,clearHistory} from '../src/progress.mjs';
import {EXERCISES,guideAt,guideAngles,guideFeedback} from '../src/guide.mjs';
const ex=EXERCISES[0],initial=guideAngles(ex.poses[0]),target=guideAngles(ex.poses[1]);
function run(mode='normal',exercise=ex){let s=sequenceState();for(let t=0;t<8000;t+=100){if(mode==='gap'&&t>=2200&&t<=2800)continue;const g=guideAt(exercise,t),expected=guideAngles(g.pose),actual=mode==='static'?guideAngles(exercise.poses[1]):expected;const ok=!guideFeedback(exercise,expected,actual)?.bad.length;observeSequence(s,{phase:g.phase,elapsed:t,actual,expected,ok});}return sequenceResult(s,guideAngles(exercise.poses[0]),guideAngles(exercise.poses[1]),exercise.joints)}
test('complete matching schematic sequence',()=>assert.deepEqual(run(),{observed:true,matched:true,motionEvidence:true}));
test('static hold cannot become a completed matching movement',()=>assert.equal(run('static').matched,false));
test('missing interval invalidates whole sequence',()=>assert.equal(run('gap').observed,false));
test('no samples produces no score',()=>assert.deepEqual(sequenceResult(sequenceState(),initial,target,ex.joints),{observed:false,matched:false,motionEvidence:false}));
test('second dynamic exercise is assessable with perfect schematic input',()=>assert.equal(run('normal',EXERCISES[2]).matched,true));
test('out-of-order phase cannot earn credit',()=>{let s=sequenceState();observeSequence(s,{phase:2,elapsed:4000,actual:target,expected:target,ok:true});assert.equal(sequenceResult(s,initial,target,ex.joints).observed,false)});
const store=()=>{let m=new Map();return{getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const record={exercise:'Guardia',date:'2026-12-12T12:00:00Z',cycles:3,observed:2,matched:1,sequences:1,sequenceMatches:1,durationSec:30};
test('history persists and can be deleted',()=>{let s=store();assert.equal(saveHistory(s,record),true);assert.deepEqual(readHistory(s),[record]);assert.equal(clearHistory(s),true);assert.deepEqual(readHistory(s),[])});
test('history strips unrelated fields',()=>{let s=store();saveHistory(s,{...record,video:'private'});assert.deepEqual(readHistory(s),[record])});
test('history rejects impossible counters',()=>{let s=store();assert.equal(saveHistory(s,{...record,matched:3}),false);assert.deepEqual(readHistory(s),[])});
test('storage denied is handled',()=>{assert.deepEqual(readHistory(null),[]);assert.equal(saveHistory(null,record),false);assert.equal(clearHistory(null),false)});
test('history bounded to fifty records',()=>{let s=store();for(let i=0;i<55;i++)saveHistory(s,{...record,durationSec:i});assert.equal(readHistory(s).length,50);assert.equal(readHistory(s)[0].durationSec,54)});
test('corrupt persisted history is ignored',()=>{let s=store();s.setItem('kiai-coach-history-v1','{bad');assert.deepEqual(readHistory(s),[]);assert.equal(saveHistory(s,record),true)});
