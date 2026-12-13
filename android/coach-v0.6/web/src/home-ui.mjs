const byId=id=>document.getElementById(id);
const avatars=[...document.querySelectorAll('[data-avatar]')];
const disciplines=[...document.querySelectorAll('[data-discipline]')];
const names={kai:'Kai',rei:'Rei'};
const defaults={martial:'guard',gym:'flex'};
const pending={yoga:'Yoga todavía no tiene una rutina específica validada.',dance:'Baile todavía no tiene una rutina específica validada.'};
const exercise=byId('exercise');
function chooseAvatar(id){
 const button=avatars.find(b=>b.dataset.avatar===id);
 if(!button||exercise.disabled)return;
 for(const b of avatars)b.setAttribute('aria-pressed',String(b===button));
 byId('homeAvatar').replaceChildren(button.querySelector('svg').cloneNode(true));
 byId('avatarGreeting').textContent='Soy '+names[id]+', tu entrenador virtual. ¿Qué querés aprender hoy?';
 byId('selectedCoach').textContent='TU COACH · '+names[id].toUpperCase();
 try{localStorage.setItem('kiai.avatar.v1',id)}catch{}
}
function chooseDiscipline(id){
 if(exercise.disabled){byId('disciplineStatus').textContent='Terminá o detené la sesión antes de cambiar de disciplina.';return;}
 if(pending[id]){byId('disciplineStatus').textContent=pending[id]+' Podés elegir otra disciplina.';return;}
 const target=defaults[id];
 if(!target||![...exercise.options].some(o=>o.value===target)){byId('disciplineStatus').textContent='Esta práctica todavía no está disponible.';return;}
 for(const b of disciplines)b.setAttribute('aria-pressed',String(b.dataset.discipline===id));
 exercise.value=target;exercise.dispatchEvent(new Event('change'));
 byId('disciplineStatus').textContent=id==='martial'?'Guardia básica · ejemplo ilustrativo.':'Flexión suave de rodillas · ejemplo ilustrativo.';
 byId('practiceLesson').scrollIntoView({block:'start'});
 exercise.focus({preventScroll:true});
}
for(const b of avatars)b.addEventListener('click',()=>chooseAvatar(b.dataset.avatar));
for(const b of disciplines)b.addEventListener('click',()=>chooseDiscipline(b.dataset.discipline));
exercise.addEventListener('change',()=>{for(const b of disciplines)b.setAttribute('aria-pressed',String(defaults[b.dataset.discipline]===exercise.value));});
new MutationObserver(()=>{for(const b of [...avatars,...disciplines])b.disabled=exercise.disabled;}).observe(exercise,{attributes:true,attributeFilter:['disabled']});
try{chooseAvatar(localStorage.getItem('kiai.avatar.v1')||'kai')}catch{}
