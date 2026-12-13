export const MODES=[
  {
    "id": "six-seven",
    "app": "KiFun",
    "name": "Six-seven",
    "kind": "alternate",
    "goal": 6,
    "labels": [
      "Subí la muñeca izquierda",
      "Subí la muñeca derecha"
    ],
    "description": "Alterná la altura de las manos, una arriba y otra abajo, a la altura del pecho. Adaptación libre del meme; no detecta dedos ni palmas."
  },
  {
    "id": "aura",
    "app": "KiAura",
    "name": "Modo estatua",
    "kind": "hold",
    "goal": 5,
    "labels": [
      "Extendé ambos brazos hacia los lados"
    ],
    "description": "Mantené los brazos abiertos durante cinco segundos. Los puntos miden el desafío, no tu apariencia ni personalidad."
  },
  {
    "id": "dance",
    "app": "KiDance",
    "name": "Arriba y abajo",
    "kind": "alternate",
    "goal": 8,
    "labels": [
      "Subí los dos brazos",
      "Bajá los dos brazos"
    ],
    "description": "Alterná brazos arriba y abajo a tu ritmo; sin música ni saltos."
  },
  {
    "id": "fit",
    "app": "KiFit",
    "name": "Elevación de brazos",
    "kind": "alternate",
    "goal": 6,
    "labels": [
      "Subí los dos brazos",
      "Bajá los dos brazos"
    ],
    "description": "Movimientos suaves, sin peso, dentro de un rango cómodo. Se cuentan cambios de posición, no repeticiones completas."
  }
];
export function classify(id,l){
 const ix=[11,12,13,14,15,16]; if(!ix.every(i=>l?.[i]&&Number.isFinite(l[i].x)&&Number.isFinite(l[i].y)&&l[i].visibility>=.65))return null;
 const [a,b,c,d,e,f]=ix.map(i=>l[i]);const s=Math.hypot(a.x-b.x,a.y-b.y); if(s<.06||s>.85)return null;
 const y=(a.y+b.y)/2, left=(e.y-y)/s,right=(f.y-y)/s;
 if(id==="six-seven"){if(left<.15&&right>.45)return 0;if(right<.15&&left>.45)return 1;return -1}
 if(id==="aura"){const center=(a.x+b.x)/2;return Math.abs(left)<.35&&Math.abs(right)<.35&&Math.abs(e.x-center)>s*.8&&Math.abs(f.x-center)>s*.8&&(e.x-center)*(f.x-center)<0?0:-1}
 if(id==="fit"||id==="dance"){if(left<-.45&&right<-.45)return 0;if(left>.65&&right>.65)return 1;return -1}return null
}

export function createState(){return {count:0,phase:0,hold:0,visible:0,last:null,stable:0,done:false}}

export function advance(mode,state,pose,t){
 if(state.done||!Number.isFinite(t)||(state.last!==null&&t<=state.last))return state;
 const dt=state.last===null?0:t-state.last,continuous=dt<=350;const good=pose===state.phase;let n={...state,last:t,visible:state.visible+(pose!==null&&continuous?dt:0)};
 if(!continuous||!good){n.stable=0;n.hold=0;return n}
 n.stable+=dt;
 if(mode.kind==="hold"){n.hold=n.stable;n.count=Math.min(mode.goal,Math.floor(n.hold/1000));n.done=n.hold>=mode.goal*1000;if(n.done)n.count=mode.goal}
 else if(n.stable>=300){n.count++;n.phase=1-n.phase;n.stable=0;n.done=n.count>=mode.goal}
 return n
}

export function result(mode,state){if(state.visible<1000)return null;const count=mode.kind==="hold"&&!state.done?Math.min(mode.goal,Math.floor(state.hold/1000)):state.count;return {count,goal:mode.goal,points:Math.min(100,Math.round(100*count/mode.goal)),completed:state.done}}
