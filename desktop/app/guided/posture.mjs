import {JOINTS,angle} from './motion.mjs';
import {guideAngles,guideFeedback,inFrame} from './guide.mjs';
import {lateralBaseWidth} from './progress.mjs';
// Compare only exercise-specific measurements, never unrelated hidden joints.
export const POSTURE_MS=8000, PREP_MS=5000, MAX_CAPTURE_MS=35000, FRAME_WAIT_MS=35000;
const landmarkNames={0:'cabeza',11:'hombro izquierdo',12:'hombro derecho',13:'codo izquierdo',14:'codo derecho',15:'mano izquierda',16:'mano derecha',23:'cadera izquierda',24:'cadera derecha',25:'rodilla izquierda',26:'rodilla derecha',27:'tobillo izquierdo',28:'tobillo derecho'};
export function postureAssessment(ex,world,lm,side=null){
 if(!lm?.length)return {sample:null,reason:'No detecto una persona. Mejorá la luz y acercate al encuadre.'};
 if(!world?.length)return {sample:null,reason:'Detecto tu cuerpo, pero todavía no tengo medidas 3D. Mantené la posición.'};
 const ok=i=>inFrame(lm,i)&&[world?.[i]?.x,world?.[i]?.y,world?.[i]?.z].every(Number.isFinite);
 const extra=ex.id==='guard'?[0,11,12,15,16]:ex.id==='base'?[11,12,27,28]:[];
 const choices=ex.side?(side?[side]:['left','right']):['front'];
 let reason='No hay suficientes medidas articulares.',best=null;
 for(const chosen of choices){
 const indices=ex.joints.filter(i=>chosen==='front'||i%2===(chosen==='left'?0:1));
 const needed=[...new Set([...indices.flatMap(i=>JOINTS[i].slice(1)),...extra])];
 const missing=needed.filter(i=>!ok(i));
 if(missing.length){reason='Necesito ver: '+missing.map(i=>landmarkNames[i]).join(', ')+'.';continue;}
 const actual=JOINTS.map(([,a,b,c],i)=>indices.includes(i)?angle(world[a],world[b],world[c]):null);
 const target=guideAngles(ex.poses[1]),r=guideFeedback(ex,target,actual);if(!r)continue;
 const checks=r.errors.map(e=>({key:'joint-'+e.index,label:e.name,delta:e.delta,limit:24,kind:/^(Codo|Rodilla)/.test(e.name)?'bend':'angle'}));
 if(ex.id==='guard'){
  const dist=(a,b)=>Math.hypot(world[a].x-world[b].x,world[a].y-world[b].y,world[a].z-world[b].z),width=dist(11,12);
  if(!Number.isFinite(width)||width<.05)return {sample:null,reason:'No puedo medir la separación de hombros. Mirá de frente.'};
  for(const [i,label] of [[15,'Mano izquierda'],[16,'Mano derecha']]){const ratio=dist(i,0)/width;if(!Number.isFinite(ratio))return {sample:null,reason:'No puedo medir la posición de las manos.'};checks.push({key:'hand-'+i,label,delta:Math.max(0,ratio-1.35),limit:0,kind:'hand'});}
 }
 if(ex.id==='base'){
  const w=lateralBaseWidth(world,lm);if(w===null)return {sample:null,reason:'No puedo medir la base. Mirá de frente, con los pies visibles y sin cruzarlos.'};
  checks.push({key:'base',label:'Separación de pies',delta:Math.max(0,1.15-w),limit:0,kind:'base'});
 }
 const quality=Math.min(...needed.map(i=>lm[i].visibility));
 if(!best||quality>best.quality)best={sample:{side:chosen,checks},quality,reason:''};
 }
 return best||{sample:null,reason};
}
export function postureSample(ex,world,lm,side=null){return postureAssessment(ex,world,lm,side).sample;}
export function postureState(){return {last:null,lastSample:null,validMs:0,matchingMs:0,frames:0,side:null,stats:{},gaps:0,missing:0,liveMatchMs:0};}
export function recordPosture(s,elapsed,sample){
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>MAX_CAPTURE_MS||(s.last!==null&&elapsed<=s.last))return;
 const old=s.last,prev=s.lastSample,previousLive=s.liveMatchMs;s.last=elapsed;s.lastSample=null;s.liveMatchMs=0;
 if(!sample){s.missing++;return;}
 if(!['front','left','right'].includes(sample.side)||!Array.isArray(sample.checks)||!sample.checks.length||!sample.checks.every(c=>typeof c.key==='string'&&typeof c.label==='string'&&Number.isFinite(c.delta)&&Number.isFinite(c.limit)&&c.limit>=0))return;
 if(s.side!==null&&s.side!==sample.side)return;s.side=sample.side;
 const keys=sample.checks.map(c=>c.key).sort().join('|');if(new Set(sample.checks.map(c=>c.key)).size!==sample.checks.length)return;
 if(Object.keys(s.stats).length&&keys!==Object.keys(s.stats).sort().join('|'))return;
 if(prev&&keys!==prev.checks.map(c=>c.key).sort().join('|'))return;
 s.lastSample=sample;s.frames++;
 if(old===null||!prev)return;
 if(elapsed-old>750){s.gaps++;return;}
 // Only consecutive valid samples count; allow slower phones, cap inferred exposure.
 const dt=Math.min(500,elapsed-old,POSTURE_MS-s.validMs);s.validMs+=dt;
 if(sample.checks.every(c=>Math.abs(c.delta)<=c.limit)&&prev.checks.every(c=>Math.abs(c.delta)<=c.limit)){s.matchingMs+=dt;s.liveMatchMs=previousLive+dt;}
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
 if(coverage<.999||s.frames<16)return {status:'insufficient',coverage,match:null,good:[],corrections:[]};
 const values=Object.values(s.stats),good=values.filter(a=>a.good/s.validMs>=.8).map(a=>a.label),bad=values.filter(a=>(a.positive+a.negative)/s.validMs>.2).sort((a,b)=>(b.positive+b.negative)-(a.positive+a.negative));
 const corrections=bad.map(correction);if(match<.8&&!corrections.length)corrections.push('Mantené todas las articulaciones evaluadas cerca del ejemplo al mismo tiempo.');
 return {status:match>=.8&&!corrections.length?'matched':'adjust',coverage,match,good,corrections};
}

// Recovery is deliberately separate from scoring: never combine two anatomical sides.
export function profileRecovery(previous,now,locked,alternate,remaining,restarts){
 if(!Number.isFinite(now)||!locked||locked==='front'||!alternate||alternate===locked||remaining<10000||restarts>=1)return {pending:null,restart:false};
 const pending=previous&&previous.side===alternate&&now>previous.last&&now-previous.last<=750?{...previous,last:now}:{side:alternate,since:now,last:now};
 return {pending,restart:now-pending.since>=1500};
}
