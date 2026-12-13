import test from 'node:test';
import assert from 'node:assert/strict';
import {MODES,classify,createState,advance,result} from './core.mjs';
function points(){const p=Array.from({length:33},()=>({x:.5,y:.5,visibility:1}));p[11]={x:.4,y:.4,visibility:1};p[12]={x:.6,y:.4,visibility:1};p[15]={x:.35,y:.37,visibility:1};p[16]={x:.65,y:.52,visibility:1};return p}
test('six-seven left and right',()=>{const p=points();assert.equal(classify('six-seven',p),0);p[15].y=.52;p[16].y=.37;assert.equal(classify('six-seven',p),1)});
test('occlusion rejects samples',()=>{const p=points();p[15].visibility=.2;assert.equal(classify('six-seven',p),null)});
test('dance up and fit down',()=>{const p=points();p[15].y=p[16].y=.2;assert.equal(classify('dance',p),0);p[15].y=p[16].y=.6;assert.equal(classify('fit',p),1)});
test('aura arms extended',()=>{const p=points();p[15].x=.1;p[16].x=.9;p[15].y=p[16].y=.4;assert.equal(classify('aura',p),0)});
test('alternate, no duplicate counts or stale time',()=>{let s=createState();for(let t=0;t<=800;t+=100)s=advance(MODES[0],s,0,t);assert.equal(s.count,1);assert.equal(s.phase,1);for(let t=900;t<=1400;t+=100)s=advance(MODES[0],s,1,t);assert.equal(s.count,2);assert.equal(advance(MODES[0],s,0,1400),s);s=advance(MODES[0],s,0,2500);assert.equal(s.stable,0);assert.equal(s.count,2)});
test('no fabricated score without samples',()=>assert.equal(result(MODES[0],createState()),null));
test('continuous hold',()=>{let s=createState();for(let t=0;t<=5100;t+=100)s=advance(MODES[1],s,0,t);assert.equal(s.done,true);assert.equal(result(MODES[1],s).points,100)});
test('interrupted hold',()=>{let s=createState();for(let t=0;t<=2000;t+=100)s=advance(MODES[1],s,0,t);s=advance(MODES[1],s,null,2100);assert.equal(s.hold,0);assert.equal(result(MODES[1],s).points,0)});
test('unknown and missing input',()=>{assert.equal(classify('unknown',points()),null);assert.equal(classify('aura',[]),null)});
