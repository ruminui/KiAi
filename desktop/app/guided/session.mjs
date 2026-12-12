import {POSTURE_MS,PREP_MS,MAX_CAPTURE_MS,FRAME_WAIT_MS,profileRecovery,postureAssessment,postureState,recordPosture,postureResult} from './posture.mjs';
export class GuidedSession {
 constructor(ex,now){this.ex=ex;this.wait=now;this.prep=null;this.prepSide=null;this.lastPrep=null;this.start=null;this.state=postureState();this.alternate=null;this.restarts=0;this.reason='';this.report=null;this.lastTime=null;}
 finish(reason=''){if(this.report)return this.report;this.report={...postureResult(this.state),reason:reason||this.reason,measuredMs:this.state.validMs,frames:this.state.frames,gaps:this.state.gaps,missing:this.state.missing,side:this.state.side,restarts:this.restarts};return this.report;}
 pulse(now){if(this.report)return this.report;if(this.start!==null&&now-this.start>=MAX_CAPTURE_MS)return this.finish('Tiempo máximo de captura alcanzado. '+this.reason);if(this.start===null&&now-this.wait>=FRAME_WAIT_MS)return this.finish('No se logró un encuadre estable. '+this.reason);return null;}
 frame(now,world,lm){
  if(this.report||!Number.isFinite(now)||now<this.wait||(this.lastTime!==null&&now<=this.lastTime))return;
  if(this.pulse(now))return;
  this.lastTime=now;
  let {sample,reason}=postureAssessment(this.ex,world,lm,this.state.side);
  this.reason=reason;
  if(this.start===null){
   if(!sample){this.prep=null;this.prepSide=null;this.lastPrep=null;return;}
   if(this.prep===null||this.prepSide!==sample.side||this.lastPrep===null||now-this.lastPrep>750){this.prep=now;this.prepSide=sample.side;}
   this.lastPrep=now;
   if(now-this.prep<PREP_MS)return;
   this.start=now;this.state=postureState();
  }
  if(this.ex.side&&!sample&&this.state.side){
   const other=postureAssessment(this.ex,world,lm).sample;
   const r=profileRecovery(this.alternate,now,this.state.side,other?.side,MAX_CAPTURE_MS-(now-this.start),this.restarts);
   this.alternate=r.pending;
   if(r.restart){this.state=postureState();this.restarts++;this.alternate=null;sample=other;this.reason='';}
  }else this.alternate=null;
  recordPosture(this.state,now-this.start,sample);
  if(this.state.validMs>=POSTURE_MS)this.finish();
 }
 lost(now){if(this.report)return;this.frame(now,null,null);this.prep=null;this.prepSide=null;this.lastPrep=null;this.alternate=null;this.state.liveMatchMs=0;this.state.lastSample=null;}
}
