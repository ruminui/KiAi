import {JOINTS} from './motion.mjs';
import {guideAngles,guideFeedback,trackingSample,inFrame} from './guide.mjs';
import {lateralBaseWidth} from './progress.mjs';
// Fixed observation window; comparisons are to illustrative references, not an expert's assessment.
export const POSTURE_MS=8000, PREP_MS=5000;
export function postureSample(ex,world,lm,side=null){
 const sample=trackingSample(ex,world,lm,side);if(!sample||(side&&sample.side!==side))return null;
 const target=guideAngles(ex.poses[1]),r=guideFeedback(ex,target,sample.actual);if(!r)return null;
 const checks=r.errors.map(e=>({key:'joint-'+e.index,label:e.name,delta:e.delta,limit:24,kind:/^(Codo|Rodilla)/.test(e.name)?'bend':'angle'}));
 if(ex.id==='guard'){
  const ok=i=>inFrame(lm,i)&&[world?.[i]?.x,world?.[i]?.y,world?.[i]?.z].every(Number.isFinite);
  if(![0,11,12,15,16].every(ok))return null;
  const dist=(a,b)=>Math.hypot(world[a].x-world[b].x,world[a].y-world[b].y,world[a].z-world[b].z),width=dist(11,12);
  if(!Number.isFinite(width)||width<.05)return null;
  for(const [i,label] of [[15,'Mano izquierda'],[16,'Mano derecha']]){const ratio=dist(i,0)/width;if(!Number.isFinite(ratio))return null;checks.push({key:'hand-'+i,label,delta:Math.max(0,ratio-1.35),limit:0,kind:'hand'});}
 }
 if(ex.id==='base'){
  const w=lateralBaseWidth(world,lm);if(w===null)return null;
  checks.push({key:'base',label:'Separación de pies',delta:Math.max(0,1.15-w),limit:0,kind:'base'});
 }
 return {side:sample.side,checks};
}
export function postureState(){return {last:null,lastSample:null,validMs:0,matchingMs:0,frames:0,side:null,stats:{}};}
export function recordPosture(s,elapsed,sample){
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>POSTURE_MS||(s.last!==null&&elapsed<=s.last))return;
 const old=s.last,prev=s.lastSample;s.last=elapsed;s.lastSample=null;
 if(!sample||!['front','left','right'].includes(sample.side)||!Array.isArray(sample.checks)||!sample.checks.length||!sample.checks.every(c=>typeof c.key==='string'&&typeof c.label==='string'&&Number.isFinite(c.delta)&&Number.isFinite(c.limit)&&c.limit>=0))return;
 if(s.side!==null&&s.side!==sample.side)return;s.side=sample.side;
 const keys=sample.checks.map(c=>c.key).sort().join('|');if(new Set(sample.checks.map(c=>c.key)).size!==sample.checks.length)return;
 if(Object.keys(s.stats).length&&keys!==Object.keys(s.stats).sort().join('|'))return;
 s.lastSample=sample;s.frames++;
 if(old===null||!prev||elapsed-old>250)return;
 // Credit only intervals bracketed by two valid samples. Cap exposure at 150 ms.
 const dt=Math.min(150,elapsed-old);s.validMs+=dt;
 if(sample.checks.every(c=>Math.abs(c.delta)<=c.limit)&&prev.checks.every(c=>Math.abs(c.delta)<=c.limit))s.matchingMs+=dt;
 for(const c of sample.checks){const a=s.stats[c.key]??={label:c.label,kind:c.kind,good:0,positive:0,negative:0};if(Math.abs(c.delta)<=c.limit)a.good+=dt;else if(c.delta>0)a.positive+=dt;else a.negative+=dt;}
}
function correction(a){
 if(a.kind==='hand')return 'Acercá suavemente la '+a.label.toLowerCase()+' a la cara.';
 if(a.kind==='base')return 'Separá un poco los pies hacia los lados, si es cómodo.';
 if(a.kind==='bend'){if(a.positive&&a.negative&&Math.min(a.positive,a.negative)>=.35*Math.max(a.positive,a.negative))return a.label+': mantené el ángulo más estable, como en el ejemplo.';return a.label+': '+(a.positive>a.negative?'flexioná un poco más':'extendé un poco más')+', sin forzar.';}
 return a.label+': ajustá el ángulo para acercarte al ejemplo.';
}
export function postureResult(s){
 const coverage=Math.min(1,s.validMs/POSTURE_MS),match=s.validMs?s.matchingMs/s.validMs:0;
 if(coverage<.7||s.frames<30)return {status:'insufficient',coverage,match:null,good:[],corrections:[]};
 const values=Object.values(s.stats),good=values.filter(a=>a.good/s.validMs>=.8).map(a=>a.label),bad=values.filter(a=>(a.positive+a.negative)/s.validMs>.2).sort((a,b)=>(b.positive+b.negative)-(a.positive+a.negative));
 const corrections=bad.map(correction);if(match<.8&&!corrections.length)corrections.push('Mantené todas las articulaciones evaluadas cerca del ejemplo al mismo tiempo.');
 return {status:match>=.8&&!corrections.length?'matched':'adjust',coverage,match,good,corrections};
}
