import test from 'node:test';
import assert from 'node:assert/strict';
import {EXERCISES,trackingSample,breaksContinuity} from '../src/guide.mjs';
function input(ex){const lm=Array.from({length:33},()=>({x:.5,y:.5,visibility:1}));const world=Array.from({length:33},()=>null);for(const [i,[x,y]] of Object.entries(ex.poses[1]))world[i]={x:x/100,y:y/100,z:0};return {lm,world}}
test('front accepts full visible geometry',()=>{const ex=EXERCISES[0],{lm,world}=input(ex);assert.equal(trackingSample(ex,world,lm).side,'front')});
test('no pose data returns no sample',()=>assert.equal(trackingSample(EXERCISES[0],undefined,undefined),null));
test('front refuses offscreen required joints',()=>{const ex=EXERCISES[0],{lm,world}=input(ex);lm[15].x=.99;assert.equal(trackingSample(ex,world,lm),null)});
test('profile prefers prior valid side and masks other side',()=>{const ex=EXERCISES[4],{lm,world}=input(ex);const s=trackingSample(ex,world,lm,'right');assert.equal(s.side,'right');assert.ok(s.actual.every((v,i)=>i%2===1||v===null))});
test('profile chooses alternate side if preferred side disappears',()=>{const ex=EXERCISES[4],{lm,world}=input(ex);lm[15].visibility=0;assert.equal(trackingSample(ex,world,lm,'left').side,'right')});
test('profile never uses angles from a side with missing leg tracking',()=>{const ex=EXERCISES[4],{lm,world}=input(ex);lm[27].visibility=0;world[14]=null;assert.equal(trackingSample(ex,world,lm),null)});
test('profile refuses invalid world coordinates',()=>{const ex=EXERCISES[4],{lm,world}=input(ex);world[13].x=NaN;world[14].x=Infinity;assert.equal(trackingSample(ex,world,lm),null)});
test('first sample and ordinary cadence preserve continuity',()=>{assert.equal(breaksContinuity(null,0,null,'left'),false);assert.equal(breaksContinuity(100,200,'left','left'),false)});
test('gap cannot advance countdown or hold',()=>assert.equal(breaksContinuity(100,451,'left','left'),true));
test('side change restarts current cycle',()=>assert.equal(breaksContinuity(100,200,'left','right'),true));
test('non-monotonic or invalid timestamp rejected',()=>{for(const now of [100,99,NaN,Infinity])assert.equal(breaksContinuity(100,now,'left','left'),true)});
