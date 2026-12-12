(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.KiAi;
const BIN=250;
class TimedPosture{
 constructor(tech,ref,duration,tolerance=18){
  if(!E.complete(ref,tech)||![5000,10000,15000].includes(duration))throw Error('Referencia o duración inválida');
  this.tech=tech;this.ref=Object.fromEntries(E.TECH[tech].map(k=>[k,ref[k]]));this.duration=duration;this.tolerance=Number.isFinite(tolerance)?Math.max(5,Math.min(45,tolerance)):18;this.bins=Array(duration/BIN).fill(null);this.last=-1;
 }
 add(angles,elapsed){
  if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=this.duration||elapsed<=this.last)return false;
  this.last=elapsed;const i=Math.floor(elapsed/BIN);
  if(this.bins[i]!==null||!E.complete(angles,this.tech))return false;
  this.bins[i]=Object.fromEntries(E.TECH[this.tech].map(k=>[k,angles[k]]));return true;
 }
 result(){
  const total=this.bins.length,valid=this.bins.filter(Boolean),coverage=valid.length/total;
  let gap=0,maxGap=0;for(const b of this.bins){gap=b?0:gap+1;maxGap=Math.max(gap,maxGap)}
  const base={total,valid:valid.length,coverage,maxGapMs:maxGap*BIN,score:null,matchRate:null,issues:[]};
  if(coverage<.8||maxGap>=4)return {...base,state:'insufficient'};
  const comparisons=valid.map(a=>E.compare(a,this.ref,this.tech,this.tolerance));
  const matchRate=comparisons.filter(r=>r.state==='ok'&&!r.issues.length).length/valid.length;
  const issues=E.TECH[this.tech].map(key=>{
   const deltas=valid.map(a=>a[key]-this.ref[key]),bad=deltas.filter(d=>Math.abs(d)>this.tolerance);
   const higher=bad.filter(d=>d>0).length,lower=bad.length-higher;
   return {key,target:this.ref[key],meanAbs:deltas.reduce((s,d)=>s+Math.abs(d),0)/valid.length,rate:bad.length/valid.length,direction:higher===lower?'mixed':higher>lower?'higher':'lower'};
  }).filter(x=>x.rate>0).sort((a,b)=>b.rate-a.rate||b.meanAbs-a.meanAbs);
  return {...base,state:matchRate>=.8?'near':'different',score:Math.round(comparisons.reduce((s,r)=>s+r.score,0)/valid.length),matchRate,issues};
 }
}
// Experimental front-facing guard checks, aligned with Android's hand-distance rule.
// This is a limited observable checklist, not a certified martial-arts reference.
const GUARD_LIMIT=1.35, GUARD_POINTS=[[0,'cara'],[11,'hombro izquierdo'],[12,'hombro derecho'],[15,'mano izquierda'],[16,'mano derecha']];
function guardSample(world,screen){
 const missing=GUARD_POINTS.filter(([i])=>{const p=screen?.[i],w=world?.[i];return !p||!w||![p.x,p.y,p.visibility,w.x,w.y,w.z].every(Number.isFinite)||p.visibility<.65||p.x<.02||p.x>.98||p.y<.02||p.y>.98}).map(([,label])=>label);
 if(missing.length)return {state:'missing',missing};
 const dist=(a,b)=>Math.hypot(world[a].x-world[b].x,world[a].y-world[b].y,world[a].z-world[b].z);
 const width=dist(11,12);
 // Reject side-on/collapsed shoulder projections. Requires front-facing framing.
 if(!Number.isFinite(width)||width<.05||Math.abs(screen[11].x-screen[12].x)<.06)return {state:'view',missing:[]};
 const ratios=[dist(15,0)/width,dist(16,0)/width];if(!ratios.every(Number.isFinite))return {state:'missing',missing:['manos']};
 return {state:'observed',ratios,checks:ratios.map(x=>x<=GUARD_LIMIT)};
}
class GuardWindow{
 constructor(duration){if(![5000,10000,15000].includes(duration))throw Error('Duración inválida');this.tech='guardia';this.duration=duration;this.bins=Array(duration/BIN).fill(null);this.last=-1;this.diagnostics={missing:0,view:0};}
 add(world,screen,elapsed){
  if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=this.duration||elapsed<=this.last)return false;
  this.last=elapsed;const i=Math.floor(elapsed/BIN);if(this.bins[i]!==null)return false;
  const sample=guardSample(world,screen);
  if(sample.state!=='observed'){this.diagnostics[sample.state]++;return false;}
  this.bins[i]=sample;return true;
 }
 result(){
  const total=this.bins.length,valid=this.bins.filter(Boolean),coverage=valid.length/total;
  let gap=0,maxGap=0;for(const b of this.bins){gap=b?0:gap+1;maxGap=Math.max(gap,maxGap)}
  const base={total,valid:valid.length,coverage,maxGapMs:maxGap*BIN,score:null,matchRate:null,issues:[],diagnostics:{...this.diagnostics}};
  if(coverage<.8||maxGap>=4)return {...base,state:'insufficient'};
  const matchRate=valid.filter(s=>s.checks.every(Boolean)).length/valid.length;
  const issues=['mano izquierda','mano derecha'].map((label,i)=>({label,rate:valid.filter(s=>!s.checks[i]).length/valid.length})).filter(x=>x.rate>0).sort((a,b)=>b.rate-a.rate);
  return {...base,state:matchRate>=.8?'near':'different',score:Math.round(matchRate*100),matchRate,issues};
 }
}
const api={TimedPosture,GuardWindow,guardSample,GUARD_LIMIT,BIN};if(typeof module!=='undefined')module.exports=api;else root.KiAiTimed=api;
})(globalThis);
