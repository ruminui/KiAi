// Deterministic, state-grounded coach. No external chat service or raw landmarks.
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const clean=(s,n=450)=>String(s??'').trim().slice(0,n);
export function respond(question,context={}){
 const q=norm(question).slice(0,240), name=clean(context.exercise,80)||'el ejercicio seleccionado';
 const instruction=clean(context.instruction), view=clean(context.view), feedback=clean(context.feedback), detail=clean(context.detail), summary=clean(context.summary,650);
 const result=(text,action=null)=>({text,action});
 if(!q)return result('Elegí una consulta o escribí una pregunta sobre tu práctica.');
 if(/dolor|duele|lesion|lastim|mareo|fractura/.test(q))return result('Si sentís dolor o mareo, detené la práctica. No puedo diagnosticar lesiones ni evaluar si un movimiento es seguro. Consultá a un profesional.',context.active?'stop':null);
 if(/^(detener|parar|cancelar|pausar)( entrenamiento| camara| practica| sesion)?[.!]?$/i.test(q))return result(context.active?'Detengo el entrenamiento.':'La cámara ya está apagada.',context.active?'stop':null);
 if(/^(empezar|iniciar|comenzar)( entrenamiento| practica| sesion)?[.!]?$/i.test(q))return result(context.active?'Ya estamos entrenando. Seguí las indicaciones en vivo.':'Tocá Empezar entrenamiento y autorizá la cámara. No la activo sin que lo decidas.');
 if(/privacidad|datos|video|graba|internet|offline/.test(q))return result('MediaPipe analiza la cámara en el dispositivo. No guardamos ni enviamos video en este flujo. El navegador descarga el motor y el modelo de Internet. El historial de sesiones queda en este dispositivo.');
 if(/resultado|puntaje|puntuacion|progreso|como me fue|evaluacion|resumen/.test(q))return result(summary?'Último resultado: '+summary:context.active?'La evaluación sigue en curso. '+feedback+' '+detail:'Todavía no hay un resultado de esta sesión. Elegí un ejercicio y completá la evaluación.');
 if(/correg|corrij|correcc|que hago mal|como voy|bien|postura|encuadre/.test(q)&&! /como (hago|se hace|practico)|explic/.test(q))return result(context.active?'Estado actual: '+(feedback||'Esperando mediciones.')+(detail?' '+detail:'')+'. Si no hay datos suficientes, no puedo evaluar tu postura.':summary?'Último informe: '+summary:'Todavía no estoy evaluando tu postura. Activá la cámara para recibir observaciones reales.');
 if(/ejercicio|ejemplo|como (hago|se hace|practico)|explic|tecnica|guia|ayuda/.test(q))return result(name+': '+(instruction||'Seguí el ejemplo animado.')+(view?' '+view:'')+' Practicá lentamente, sin contacto ni dolor.');
 if(/hola|buenas|quien sos|que sos|coach/.test(q))return result('Soy KiAi Coach. Te explico los ejercicios y te ayudo a interpretar las mediciones de la cámara. Elegí una técnica y mirá el ejemplo para empezar.');
 return result('Puedo explicar el ejercicio, consultar qué indica la cámara, resumir el resultado, explicar privacidad o detener la práctica. No soy un modelo de conversación abierta ni un instructor certificado.');
}
export function speakCoach(text,env=globalThis){
 try{const synth=env.speechSynthesis;if(!synth||typeof env.SpeechSynthesisUtterance!=='function')return false;const voice=synth.getVoices().find(v=>v.localService&&/^es(-|_)/i.test(v.lang));if(!voice)return false;const u=new env.SpeechSynthesisUtterance(clean(text,850));u.lang=voice.lang;u.voice=voice;u.rate=.95;synth.cancel();synth.speak(u);return true}catch{return false}
}
