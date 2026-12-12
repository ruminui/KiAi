import {answerWithModel,conversationalFallback,openLocalModel,speakCoach} from './coach-agent.mjs';
const $=id=>document.getElementById(id);
const initial='Hola, soy KiAi Coach. Puedo explicarte el ejercicio, consultar tu entrenamiento y ayudarte a interpretar los resultados.';
let history=[],model=null,loading=false,busy=false,epoch=0,modelEpoch=0,request=null,latest=initial;
function context(){return {exercise:$('exercise').selectedOptions[0]?.textContent,instruction:$('instruction').textContent,view:$('viewhint').textContent,setup:$('setup').textContent,timer:$('timer').textContent,active:!$('stop').hidden,feedback:$('feedback').textContent,detail:$('details').textContent,summary:$('summary').hidden?'':$('summary').textContent}}
function append(role,text,source=''){const el=document.createElement('div');el.className='chat-message '+role;const name=document.createElement('strong');name.textContent=role==='user'?'Vos':'KiAi Coach'+(source?' · '+source:'');const message=document.createElement('p');message.textContent=text;el.append(name,message);$('coachAnswer').append(el);while($('coachAnswer').children.length>30)$('coachAnswer').firstChild.remove();$('coachAnswer').scrollTop=$('coachAnswer').scrollHeight;history.push({role,text});history=history.slice(-30);if(role==='assistant')latest=text}
function voice(text){$('coachVoiceStatus').textContent=!$('voice').checked?'Voz desactivada.':speakCoach(text)?'Voz local activada.':'Voz local en español no disponible; podés leer la respuesta.'}
function cancel(){epoch++;request?.abort();request=null;busy=false;$('coachThinking').textContent='';$('coachSend').disabled=false;}
async function ask(question){question=String(question??'').trim().slice(0,240);if(!question)return;
 const snapshot=context(),prior=history.slice(),fallback=conversationalFallback(question,snapshot,prior);
 if(busy){if(fallback.action==='stop')cancel();else return;}
 const id=++epoch;append('user',question);busy=true;$('coachSend').disabled=true;$('coachThinking').textContent='Preparando respuesta…';
 request=new AbortController();const signal=request.signal;
 const controller=request;let timer=setTimeout(()=>controller.abort(),10000);
 try{const r=await answerWithModel(model,question,snapshot,prior,signal);if(id!==epoch)return;if(r.action==='stop')$('stop').click();append('assistant',r.text,r.source);voice(r.text);}finally{clearTimeout(timer);if(id===epoch){busy=false;request=null;$('coachThinking').textContent='';$('coachSend').disabled=false;}}
}
$('coachForm').addEventListener('submit',e=>{e.preventDefault();const q=$('coachQuestion').value;if(busy&&conversationalFallback(q,context(),history).action!=='stop')return;$('coachQuestion').value='';ask(q)});
for(const btn of document.querySelectorAll('[data-coach-question]'))btn.addEventListener('click',()=>ask(btn.dataset.coachQuestion));
$('coachSpeak').addEventListener('click',()=>voice(latest));
$('coachReset').addEventListener('click',()=>{cancel();modelEpoch++;model?.destroy?.();model=null;$('coachEnableAI').disabled=loading;history=[];$('coachAnswer').replaceChildren();append('assistant',initial);$('coachModelStatus').textContent='Modo contextual. La IA generativa local es opcional.';window.speechSynthesis?.cancel()});
$('coachEnableAI').addEventListener('click',async()=>{if(loading||model)return;loading=true;const startEpoch=modelEpoch;$('coachEnableAI').disabled=true;$('coachModelStatus').textContent='Comprobando disponibilidad del modelo local…';try{const session=await openLocalModel(globalThis.LanguageModel,p=>{if(startEpoch!==modelEpoch)return;$('coachModelStatus').textContent='Descargando modelo local: '+p+'%'});if(startEpoch!==modelEpoch){session.destroy?.();return;}model=session;$('coachModelStatus').textContent='IA generativa local activada para consultas abiertas. Las mediciones y acciones siguen bajo control del motor.';}catch{$('coachModelStatus').textContent='Modelo local no disponible en este navegador. El coach contextual sigue funcionando.';}finally{loading=false;$('coachEnableAI').disabled=!!model}});
window.addEventListener('pagehide',()=>{cancel();modelEpoch++;model?.destroy?.();model=null});
append('assistant',initial);
