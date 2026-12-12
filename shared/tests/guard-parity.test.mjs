import test from 'node:test';import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {EXERCISES} from '../../android/coach-v0.6/web/src/guide.mjs';
import {postureAssessment} from '../../android/coach-v0.6/web/src/posture.mjs';
const require=createRequire(import.meta.url);
const {guardSample}=require('../../desktop/app/timed.js');
const ex=EXERCISES.find(e=>e.id==='guard');
function frame(){const world=Array(33).fill(null),screen=Array(33).fill(null);for(const [i,[x,y]] of Object.entries(ex.poses[1])){world[i]={x:x/100,y:y/100,z:0};screen[i]={x:x/320,y:y/222,visibility:1}}return {world,screen}}
function compareHands(world,screen){const w=guardSample(world,screen),a=postureAssessment(ex,world,screen);assert.equal(w.state,'observed');assert.ok(a.sample,a.reason);const checks=[15,16].map(i=>{const c=a.sample.checks.find(c=>c.key==='hand-'+i);assert.ok(c);return Math.abs(c.delta)<=c.limit});assert.deepEqual(w.checks,checks);return checks}
test('same synthetic guard has same hand checks',()=>{const {world,screen}=frame();assert.deepEqual(compareHands(world,screen),[true,true])});
test('same lowered left hand rejected by both',()=>{const {world,screen}=frame();world[15].y+=1;assert.deepEqual(compareHands(world,screen),[false,true])});
test('same lowered right hand rejected by both',()=>{const {world,screen}=frame();world[16].y+=1;assert.deepEqual(compareHands(world,screen),[true,false])});
test('missing legs are not required for guard hands',()=>{const {world,screen}=frame();for(const i of [23,24,25,26,27,28]){world[i]=null;screen[i]=null}assert.deepEqual(compareHands(world,screen),[true,true])});
test('both abstain when left hand hidden',()=>{const {world,screen}=frame();screen[15].visibility=0;assert.equal(guardSample(world,screen).state,'missing');assert.equal(postureAssessment(ex,world,screen).sample,null)});
test('both abstain if face absent',()=>{const {world,screen}=frame();world[0]=null;assert.equal(guardSample(world,screen).state,'missing');assert.equal(postureAssessment(ex,world,screen).sample,null)});

import {readFileSync} from 'node:fs';
for(const n of ['motion','guide','progress','posture'])test('identical shared Android/Windows '+n+' module',()=>{const a=readFileSync(new URL('../../android/coach-v0.6/web/src/'+n+'.mjs',import.meta.url)),w=readFileSync(new URL('../../desktop/app/guided/'+n+'.mjs',import.meta.url));assert.deepEqual(w,a)});
