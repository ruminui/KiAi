export const JOINTS = [
 ['Hombro izquierdo',13,11,23],['Hombro derecho',14,12,24],
 ['Codo izquierdo',11,13,15],['Codo derecho',12,14,16],
 ['Cadera izquierda',11,23,25],['Cadera derecha',12,24,26],
 ['Rodilla izquierda',23,25,27],['Rodilla derecha',24,26,28]
];
const validAngle=v=>Number.isFinite(v)&&v>=0&&v<=180;
export function angle(a,b,c){
 if(![a,b,c].every(p=>p&&[p.x,p.y,p.z].every(Number.isFinite)))return null;
 const u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z];
 const d=Math.hypot(...u)*Math.hypot(...v); if(!Number.isFinite(d)||d<1e-8)return null;
 return Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*v[i],0)/d)))*180/Math.PI;
}
export function features(world,visible){
 if(!world||!visible)return null;
 const values=JOINTS.map(([,a,b,c])=>[a,b,c].every(i=>(visible[i]?.visibility??0)>=.65)?angle(world[a],world[b],world[c]):null);
 return values.filter(Number.isFinite).length>=6?values:null;
}
export function compare(target,actual){
 if(!target||!actual)return null;
 const errors=JOINTS.flatMap(([name],i)=>validAngle(target[i])&&validAngle(actual[i])?[{name,index:i,delta:actual[i]-target[i]}]:[]);
 if(errors.length<6)return null;
 const mae=errors.reduce((s,e)=>s+Math.abs(e.delta),0)/errors.length;
 return {score:Math.max(0,Math.round(100-mae*100/90)),mae,errors:errors.sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))};
}
// Time-aligned comparison, not a medical or martial arts accuracy score.
export function referenceAt(frames,t){
 if(!frames.length)return null;
 const end=frames.at(-1).t;if(t<0||t>end+250)return null;
 let best=frames[0];for(const f of frames){if(Math.abs(f.t-t)<Math.abs(best.t-t))best=f;}
 return Math.abs(best.t-t)<=300?best.values:null;
}
export function validReference(ref){return ref&&typeof ref.name==='string'&&Array.isArray(ref.frames)&&ref.frames.length>=10&&ref.frames.length<=120&&Array.from(ref.frames).every((f,i)=>f&&Number.isFinite(f.t)&&f.t>=0&&f.t<=10000&&(!i||f.t>ref.frames[i-1].t)&&Array.isArray(f.values)&&f.values.length===JOINTS.length&&Array.from(f.values).every(v=>v===null||validAngle(v))&&f.values.filter(Number.isFinite).length>=6);}

// All scores indicate resemblance to a reference, not technical correctness.
export function directionalFeedback(error){
 const joint=error.name.toLowerCase();
 if(error.name.startsWith('Codo')||error.name.startsWith('Rodilla'))return `${joint}: ${error.delta>0?'más extendido':'más flexionado'} que la referencia.`;
 return `${joint}: ángulo diferente de la referencia.`;
}
export function validateImport(input){
 if(!input||input.schema!=='kiai-reference-v1'||!validReference(input.reference))return null;
 const r=input.reference;
 return {name:r.name.slice(0,60),frames:r.frames.map(f=>({t:f.t,values:[...f.values]})),technique:typeof r.technique==='string'?r.technique.slice(0,50):'custom',origin:'importado',reviewed:false};
}
// A monotonic, bounded phase tracker: no jumps backward, no global best-pose cheating.
export function matchPhase(frames, actual, lastIndex, elapsed, windowMs=650){
 if(!Array.isArray(frames)||!frames.length||!Number.isFinite(elapsed)||!Number.isInteger(lastIndex)||lastIndex<0||lastIndex>=frames.length)return null;
 let best=null;
 for(let i=lastIndex;i<Math.min(frames.length,lastIndex+8);i++){
  const f=frames[i]; if(!f||!Number.isFinite(f.t)||Math.abs(f.t-elapsed)>windowMs)continue;
  const result=compare(f.values,actual);if(!result)continue;
  const cost=result.mae+Math.abs(f.t-elapsed)/100;
  if(!best||cost<best.cost)best={...result,index:i,cost,phaseMs:f.t};
 }
 return best;
}
