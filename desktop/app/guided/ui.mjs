import {EXERCISES} from './guide.mjs';
import {POSTURE_MS,PREP_MS,MAX_CAPTURE_MS,FRAME_WAIT_MS,postureAssessment} from './posture.mjs';
import {GuidedSession} from './session.mjs';
import {readHistory,saveHistory,clearHistory} from './progress.mjs';
const el=id=>document.getElementById(id);
let attempt=null,interval=null,ex=EXERCISES[0],completed=false,announced='',lastDiagnostic='';
const selected=()=>el('mode').value==='guided';
const usable=()=>active&&sourceKind==='webcam'&&!video.paused;
const silence=()=>{if(window.speechSynthesis)speechSynthesis.cancel()};
function showHistory(){const h=readHistory(localStorage);el('guidedHistory').replaceChildren();if(!h.length){el('guidedHistory').textContent='Sin evaluaciones guiadas.';return;}for(const r of h){const line=document.createElement('div');line.className='historyline';line.textContent=new Date(r.date).toLocaleString('es-AR',{hour12:false})+' · '+r.exercise+' · '+(r.observed?(r.matched?'Cerca del ejemplo':'Evaluada · a corregir'):'Sin datos suficientes')+' · '+r.durationSec+' s válidos';el('guidedHistory').append(line)}}
function guide(){el('guidedInstruction').textContent=ex.instruction;el('guidedView').textContent=ex.view+' · Ejemplo ilustrativo, no validación marcial.';const svg=el('guidedFigure'),ns='http://www.w3.org/2000/svg',points=ex.poses[1],edges=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
 const make=(tag,attrs)=>{const x=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));return x};
 svg.replaceChildren();for(const [a,b] of edges){if(points[a]&&points[b])svg.append(make('line',{x1:points[a][0],y1:points[a][1],x2:points[b][0],y2:points[b][1],class:'guideLimb'}))}for(const [i,[x,y]] of Object.entries(points))svg.append(i==='0'?make('circle',{cx:x,cy:y,r:12,class:'guideHead'}):make('circle',{cx:x,cy:y,r:3,class:'guideJoint'}));
 svg.setAttribute('aria-label','Ejemplo orientativo: '+ex.name);
}
function sync(){const on=selected();el('guidedControls').hidden=!on;el('legacyGuide').hidden=on;el('staticControls').hidden=el('mode').value!=='static';el('guidedStart').disabled=!on||!usable()||!!attempt;el('guidedCancel').disabled=!attempt;el('guidedExercise').disabled=!!attempt;}
function text(msg,kind=''){el('guidedStatus').textContent=msg;el('guidedStatus').dataset.kind=kind;}
function cancel(clear=false){if(attempt){clearInterval(interval);interval=null;attempt=null;silence();text('Evaluación cancelada.','warn');el('guidedClock').textContent='—';el('guidedProgress').value=0;}if(clear){completed=false;lastDiagnostic='';el('guidedReport').replaceChildren();el('guidedClock').textContent='—';el('guidedProgress').value=0;text('Activá la cámara y elegí Empezar evaluación.');}sync();}
function finish(r){if(!attempt)return;const hadStart=attempt.start!==null;clearInterval(interval);interval=null;attempt=null;completed=true;const ok=r.status!=='insufficient',matched=r.status==='matched';
 const title=matched?'¡Bien! Cerca del ejemplo.':ok?'Evaluada: necesita ajustes.':'No evaluable: datos insuficientes.';
 text(title,matched?'good':ok?'warn':'warn');el('guidedClock').textContent='Finalizado';el('guidedProgress').value=r.measuredMs;el('guidedReport').replaceChildren();
 const add=s=>{const p=document.createElement('p');p.textContent=s;el('guidedReport').append(p)};
 add((r.measuredMs/1000).toFixed(1)+' de 8 s válidos · '+r.frames+' muestras · '+r.gaps+' saltos · '+r.missing+' muestras sin datos'+(r.side&&r.side!=='front'?' · Lado '+(r.side==='left'?'izquierdo':'derecho'):'')+' · '+r.restarts+' reinicios de lado.');
 if(ok){add('Coincidencia con el ejemplo: '+Math.round(r.match*100)+'%.');if(r.good.length)add('Bien: '+r.good.join(', ')+'.');for(const c of r.corrections)add(c);}
 else add(r.reason||'Revisá el encuadre y repetí.');
 if(hadStart&&!saveHistory(localStorage,{mode:'posture',exercise:ex.name,date:new Date().toISOString(),cycles:1,observed:ok?1:0,matched:matched?1:0,sequences:0,sequenceMatches:0,durationSec:Math.round(r.measuredMs/1000)}))add('No se pudo guardar el historial.');
 showHistory();say(title+(r.corrections[0]?' '+r.corrections[0]:''),true);sync();
}
function render(now){if(!attempt)return;const r=attempt.pulse(now);if(r){finish(r);return;}const s=attempt.state;el('guidedProgress').value=s.validMs;
 if(attempt.start===null){el('guidedClock').textContent=attempt.prep===null?'Encuadre':Math.max(1,Math.ceil((PREP_MS-(now-attempt.prep))/1000))+' s';text(attempt.prep===null?'Acomodá el encuadre. '+(attempt.reason||ex.view):'Prepará la postura del ejemplo.');if(attempt.prep!==null&&announced!=='prep'){announced='prep';say('Prepará la postura. Empezamos en cinco segundos.',true);}if(attempt.prep===null)announced='';return;}
 if(announced!=='capture'){announced='capture';say('Mantené la postura mientras registro ocho segundos válidos.',true);}
 el('guidedClock').textContent=(s.validMs/1000).toFixed(1)+' / 8 s';const info=' · '+s.frames+' muestras · '+Math.max(0,Math.ceil((MAX_CAPTURE_MS-(now-attempt.start))/1000))+' s disponibles';
 if(attempt.reason){text('Medición en pausa. '+attempt.reason+(attempt.alternate?' Comprobando el otro lado.':'')+info,'warn');return;}
 if(s.gaps&&s.validMs===0){text('Muestras demasiado lentas. '+info,'warn');return;}
 text((s.liveMatchMs>=500?'¡Bien! Mantené la postura.':'Registrando postura…')+info,s.liveMatchMs>=500?'good':'');
}
function begin(now=performance.now()){if(!selected()||!usable()||attempt)return false;completed=false;el('guidedReport').replaceChildren();announced='';attempt=new GuidedSession(ex,now);el('guidedProgress').value=0;sync();render(now);interval=setInterval(()=>{if(!usable()||!selected()){cancel();return;}render(performance.now())},100);return true;}
function frame(now,world,lm){if(!selected())return;if(!attempt){if(!completed){const d=postureAssessment(ex,world,lm);lastDiagnostic=d.reason;el('tracking').textContent=d.sample?'Puntos requeridos visibles':'Encuadre pendiente';text(d.sample?'Listo para evaluar. Elegí Empezar.':d.reason,'');}return;}const restarts=attempt.restarts;attempt.frame(now,world,lm);if(attempt.restarts>restarts)say('Encontré el otro lado. Reinicio la medición.',true);el('tracking').textContent=attempt.reason?'Encuadre pendiente':'Puntos requeridos visibles';if(attempt.report)finish(attempt.report);else render(now);}
function lost(){if(!attempt)return;attempt.lost(performance.now());silence();render(performance.now());}
for(const e of EXERCISES){el('guidedExercise').append(new Option(e.name,e.id))}
el('guidedExercise').onchange=()=>{cancel(true);ex=EXERCISES.find(e=>e.id===el('guidedExercise').value)||EXERCISES[0];guide();};
el('guidedStart').onclick=()=>begin();el('guidedCancel').onclick=()=>cancel();
el('guidedClear').onclick=()=>{if(confirm('¿Borrar el historial de evaluaciones guiadas?')){if(clearHistory(localStorage))showHistory();else el('guidedHistory').textContent='No se pudo borrar el historial.'}};
el('guidedExport').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(readHistory(localStorage),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='KiAi-evaluaciones-guiadas.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
window.KiAiGuided={sync,frame,lost,cancel,begin,render};guide();showHistory();el('mode').value='guided';el('mode').dispatchEvent(new Event('change'));
