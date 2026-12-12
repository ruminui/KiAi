import {respond,speakCoach} from './coach-agent.mjs';
const $=id=>document.getElementById(id);
function context(){return {exercise:$('exercise').selectedOptions[0]?.textContent,instruction:$('instruction').textContent,view:$('viewhint').textContent,active:!$('stop').hidden,feedback:$('feedback').textContent,detail:$('details').textContent,summary:$('summary').hidden?'':$('summary').textContent}}
function ask(question){const r=respond(question,context());if(r.action==='stop')$('stop').click();$('coachAnswer').textContent=r.text;if($('voice').checked){$('coachVoiceStatus').textContent=speakCoach(r.text)?'Voz local activada.':'Voz local en español no disponible; podés leer la respuesta.'}else $('coachVoiceStatus').textContent='Voz desactivada.'}
$('coachForm').addEventListener('submit',e=>{e.preventDefault();ask($('coachQuestion').value);$('coachQuestion').value=''});
for(const btn of document.querySelectorAll('[data-coach-question]'))btn.addEventListener('click',()=>ask(btn.dataset.coachQuestion));
$('coachSpeak').addEventListener('click',()=>{$('coachVoiceStatus').textContent=$('voice').checked&&speakCoach($('coachAnswer').textContent)?'Voz local activada.':'Activá Voz y comprobá que el dispositivo tenga una voz local en español.'});
