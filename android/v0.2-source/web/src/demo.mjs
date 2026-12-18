import {JOINTS} from './motion.mjs';
// Product helpers kept pure so they can be tested without a browser.

// Synthetic demo sequence (guard, straight punch, back to guard). It is NOT a
// validated technique: it only lets the practice flow run without recording first.
export function sampleReference(){
 const frames=[];
 for(let i=0;i<40;i++){
  const t=i*100,phase=Math.sin(Math.PI*i/39);
  frames.push({t,values:[
   Math.round(35+10*phase),Math.round(35+55*phase),
   Math.round(70-5*phase),Math.round(75+95*phase),
   Math.round(165-5*phase),Math.round(165-10*phase),
   Math.round(160-15*phase),Math.round(165-10*phase)
  ]});
 }
 return {name:'Ejemplo · golpe recto (demo)',frames,technique:'custom',origin:'ejemplo incluido',reviewed:false,demo:true};
}

// Turns getUserMedia / model errors into actionable Spanish messages.
export function cameraErrorMessage(error){
 const name=error?.name||'';
 if(name==='NotAllowedError'||name==='SecurityError')return 'Permiso de cámara denegado. Habilitalo en la configuración del navegador y volvé a intentar.';
 if(name==='NotFoundError'||name==='OverconstrainedError')return 'No se encontró una cámara disponible. Conectá una o probá con la otra cámara.';
 if(name==='NotReadableError'||name==='AbortError')return 'La cámara está en uso por otra aplicación. Cerrala y volvé a intentar.';
 if(/fetch|network|load/i.test(error?.message||''))return 'No se pudo descargar el modelo de pose. Revisá la conexión a internet.';
 return 'No se pudo iniciar la cámara'+(error?.message?': '+error.message:'.');
}

// Joint that most often exceeded the tolerance during a practice session.
export function focusJoint(counts){
 let best=-1,bestCount=0;
 counts.forEach((c,i)=>{if(c>bestCount){best=i;bestCount=c}});
 return best<0?null:JOINTS[best][0];
}
