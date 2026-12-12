import {JOINTS,angle} from "./motion.mjs";
// Original schematic figures. Not measured athlete data or validated technique templates.
// MediaPipe left/right anatomy: left is on the viewer's right in the front view.
const front={0:[160,30],11:[178,68],12:[142,68],13:[186,102],14:[134,102],15:[186,139],16:[134,139],23:[171,125],24:[149,125],25:[174,164],26:[146,164],27:[178,202],28:[142,202]};
const guard={...front,13:[186,100],14:[134,100],15:[173,65],16:[147,65]};
const wide={...guard,23:[173,130],24:[147,130],25:[197,162],26:[123,162],27:[215,202],28:[105,202]};
const side={0:[163,30],11:[160,68],12:[157,68],13:[165,101],14:[162,101],15:[180,82],16:[177,82],23:[150,126],24:[147,126],25:[153,164],26:[150,164],27:[153,202],28:[150,202]};
const flex={...side,0:[172,45],11:[166,83],12:[163,83],13:[178,113],14:[175,113],15:[192,86],16:[189,86],23:[144,140],24:[141,140],25:[165,168],26:[162,168],27:[153,202],28:[150,202]};
const open={...front,13:[210,79],14:[110,79],15:[242,91],16:[78,91]};
const reach={...side,13:[193,76],14:[190,76],15:[225,80],16:[222,80]};
export const EXERCISES=[
 {id:'guard',name:'Guardia básica',view:'Frente a la cámara',instruction:'Subí las manos suavemente y mantenelas cerca de la cara. Relajá los hombros. Volvé a empezar.',phases:['Prepará','Subí las manos','Mantené','Volvé'],poses:[front,guard],joints:[2,3],hold:true},
 {id:'base',name:'Base amplia',view:'Frente a la cámara',instruction:'Separá los pies cómodamente, mantené las manos arriba y flexioná levemente las rodillas. Volvé a la base inicial.',phases:['Prepará','Abrí la base','Mantené','Volvé'],poses:[guard,wide],joints:[6,7],hold:true},
 {id:'flex',name:'Flexión suave de rodillas',view:'De perfil a la cámara',instruction:'Bajá un poco la cadera flexionando las rodillas, sin dolor. Volvé despacio a estar de pie.',phases:['Prepará','Flexioná','Mantené','Subí'],poses:[side,flex],joints:[6,7],side:true,hold:true},
 {id:'open',name:'Apertura suave de brazos',view:'Frente a la cámara',instruction:'Abrí ambos brazos sin superar la altura de los hombros. Mantené un momento y bajalos despacio, sin dolor.',phases:['Prepará','Abrí los brazos','Mantené','Bajá'],poses:[front,open],joints:[0,1,2,3],hold:true},
 {id:'reach',name:'Extensión controlada de brazos',view:'De perfil a la cámara',instruction:'Desde la posición inicial, llevá las manos hacia adelante lentamente, sin bloquear los codos. Volvé despacio. No es un golpe.',phases:['Prepará','Extendé los brazos','Mantené','Volvé'],poses:[side,reach],joints:[0,1,2,3],side:true,hold:true}
];
export const GUIDE_MS=8000;
export const SESSION_CYCLES=3;
// Count only observed stable holds, never infer repetitions from time alone.
export function sessionState(){return {cycles:0,observed:0,matched:0,validMs:0,matchMs:0,bestMatchMs:0};}
export function observeHold(state,dt,matched){if(!Number.isFinite(dt)||dt<0||dt>250){state.matchMs=0;return;}const step=Math.min(150,dt);state.validMs+=step;if(matched){state.matchMs+=step;state.bestMatchMs=Math.max(state.bestMatchMs,state.matchMs)}else state.matchMs=0;}
export function finishCycle(state){state.cycles++;if(state.validMs>=1000)state.observed++;if(state.bestMatchMs>=1000)state.matched++;resetHold(state);}
export function resetHold(state){state.validMs=0;state.matchMs=0;state.bestMatchMs=0;}
// Relative measurements from world landmarks; thresholds are illustrative, not clinical.
export function geometryFeedback(ex,world,visible){
 const ok=i=>(visible?.[i]?.visibility??0)>=.65&&[world?.[i]?.x,world?.[i]?.y,world?.[i]?.z].every(Number.isFinite);
 const dist=(a,b)=>Math.hypot(world[a].x-world[b].x,world[a].y-world[b].y,world[a].z-world[b].z);
 if(ex.id==='guard'){
  if(![0,11,12,15,16].every(ok))return {missing:true};
  const width=dist(11,12);if(width<.05)return {missing:true};
  for(const i of [15,16])if(dist(i,0)/width>1.35)return {message:'Acercá suavemente las manos a la cara.',points:[i]};
 }else if(ex.id==='base'){
  if(![11,12,27,28].every(ok))return {missing:true};
  const width=dist(11,12);if(width<.05)return {missing:true};
  if(dist(27,28)/width<1.15)return {message:'Separá un poco los pies, si es cómodo.',points:[27,28]};
 }
 return {};
}
export function inFrame(lm,i){const p=lm?.[i];return !!p&&p.visibility>=.65&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=.02&&p.x<=.98&&p.y>=.02&&p.y<=.98;}
export function trackingReady(ex,lm){const ok=i=>inFrame(lm,i);if(!ok(0))return false;const sides=[[11,13,15,23,25,27],[12,14,16,24,26,28]];if(ex.side){const needsArms=ex.joints.some(i=>i<4);return sides.some(a=>(needsArms?a:a.filter(i=>![13,15,14,16].includes(i))).every(ok));}return sides.flat().every(ok);}
export function cameraError(e){switch(e?.name){case 'NotAllowedError':case 'PermissionDeniedError':return 'Habilitá Cámara en Ajustes de Android y volvé a intentar.';case 'NotFoundError':return 'No se encontró una cámara.';case 'NotReadableError':return 'Cerrá otras apps que usan la cámara y reintentá.';default:return 'Revisá Internet y volvé a intentar. Si persiste, actualizá Android System WebView.';}}

export function guideAt(ex,time){const t=((time%GUIDE_MS)+GUIDE_MS)%GUIDE_MS;let mix,phase;if(t<1500){mix=0;phase=0}else if(t<3500){mix=(t-1500)/2000;phase=1}else if(t<6000){mix=1;phase=2}else{mix=1-(t-6000)/2000;phase=3}const pose={};for(const key of Object.keys(ex.poses[0])){const a=ex.poses[0][key],b=ex.poses[1][key];pose[key]=[a[0]+(b[0]-a[0])*mix,a[1]+(b[1]-a[1])*mix]}return{pose,phase,mix};}
export function guideAngles(pose){const p=i=>pose[i]&&{x:pose[i][0],y:pose[i][1],z:0};return JOINTS.map(([,a,b,c])=>angle(p(a),p(b),p(c)));}
// Compare only during stable holds. No judgement of overall martial-arts quality.
export function guideFeedback(ex,expected,actual){if(!actual||!expected)return null;const errors=ex.joints.flatMap(i=>Number.isFinite(expected[i])&&expected[i]>=0&&expected[i]<=180&&Number.isFinite(actual[i])&&actual[i]>=0&&actual[i]<=180?[{index:i,name:JOINTS[i][0],delta:actual[i]-expected[i]}]:[]);if(ex.side){const left=ex.joints.filter(i=>i%2===0),right=ex.joints.filter(i=>i%2===1);if(![left,right].some(side=>side.length&&side.every(i=>errors.some(e=>e.index===i))))return null;}else if(errors.length<ex.joints.length)return null;errors.sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));return{errors,bad:errors.filter(e=>Math.abs(e.delta)>24)};}
export function guideMessage(result){if(!result)return 'No veo bien la articulación.';if(!result.bad.length)return 'Cerca del ejemplo.';const e=result.bad[0];if(!/^(Codo|Rodilla)/.test(e.name))return `${e.name}: ángulo diferente del ejemplo.`;return `${e.name}: ${e.delta>0?'más extendido':'más flexionado'} que el ejemplo.`;}

// Keep the evaluated joints on the same visible anatomical side in profile.
export function trackingSample(ex,world,lm,preferred=null){
 if(!trackingReady(ex,lm)||!world)return null;
 const expected=guideAngles(ex.poses[1]);
 const actual=JOINTS.map(([,a,b,c])=>[a,b,c].every(i=>inFrame(lm,i))?angle(world[a],world[b],world[c]):null);
 if(!ex.side)return guideFeedback(ex,expected,actual)?{side:'front',actual}:null;
 const needsArms=ex.joints.some(i=>i<4);
 const sides=[['left',[11,13,15,23,25,27],0],['right',[12,14,16,24,26,28],1]];
 if(preferred==='right')sides.reverse();
 for(const [side,points,parity] of sides){
  if(!points.filter(i=>needsArms||![13,15,14,16].includes(i)).every(i=>inFrame(lm,i)))continue;
  const values=actual.map((v,i)=>i%2===parity?v:null);
  if(guideFeedback(ex,expected,values))return {side,actual:values};
 }
 return null;
}
// Never let a countdown or a hold advance over unobserved wall-clock time.
export function breaksContinuity(previous,now,previousSide,side){
 return !Number.isFinite(now)||(previous!==null&&(!Number.isFinite(previous)||now<=previous||now-previous>350))||(previousSide!==null&&previousSide!==side);
}
