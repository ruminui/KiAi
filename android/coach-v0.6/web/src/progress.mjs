// Experimental sequence coverage, not a martial arts accuracy assessment.
const phaseMinimum=[500,700,1000,700];
export function sequenceState(){return {phase:-1,previous:null,seen:[0,0,0,0],matched:[0,0,0,0],start:null,peak:null,end:null};}
export function observeSequence(s,{phase,elapsed,actual,expected,ok}){
 if(!Number.isInteger(phase)||phase<0||phase>3||!Number.isFinite(elapsed)||elapsed<0||elapsed>=8000||!Array.isArray(actual)||!Array.isArray(expected))return;
 const previous=s.previous; s.previous=elapsed;
 if(phase<s.phase||phase>s.phase+1||previous!==null&&(elapsed<=previous||elapsed-previous>350)){Object.assign(s,sequenceState());return;}
 const dt=previous!==null&&phase===s.phase?Math.min(150,elapsed-previous):0;s.phase=phase;
 s.seen[phase]+=dt;if(ok)s.matched[phase]+=dt;
 const snapshot=()=>actual.map(v=>Number.isFinite(v)&&v>=0&&v<=180?v:null);
 if(phase===0&&elapsed>=500&&ok)s.start=snapshot();
 if(phase===2&&ok)s.peak=snapshot();
 if(phase===3&&elapsed>=7500&&ok)s.end=snapshot();
}
export function sequenceResult(s,initial,target,joints){
 const observed=phaseMinimum.every((min,i)=>s.seen[i]>=min);
 const eligible=joints.filter(i=>[initial[i],target[i],s.start?.[i],s.peak?.[i],s.end?.[i]].every(Number.isFinite)&&Math.abs(target[i]-initial[i])>=15);
 const moved=eligible.some(i=>{const delta=target[i]-initial[i],change=s.peak[i]-s.start[i];return change*Math.sign(delta)>=Math.max(10,Math.abs(delta)*.45)&&Math.abs(s.end[i]-s.start[i])<=18;});
 return {observed,matched:observed&&moved&&phaseMinimum.every((min,i)=>s.matched[i]>=min),motionEvidence:moved};
}
const HISTORY_KEY='kiai-coach-history-v1',HISTORY_LIMIT=50;
function validRecord(r){return !!r&&typeof r.exercise==='string'&&r.exercise.length>0&&r.exercise.length<=80&&Number.isFinite(Date.parse(r.date))&&Number.isInteger(r.cycles)&&r.cycles>0&&r.cycles<=3&&Number.isInteger(r.observed)&&r.observed>=0&&r.observed<=r.cycles&&Number.isInteger(r.matched)&&r.matched>=0&&r.matched<=r.observed&&Number.isInteger(r.sequences)&&r.sequences>=0&&r.sequences<=r.cycles&&Number.isInteger(r.sequenceMatches)&&r.sequenceMatches>=0&&r.sequenceMatches<=r.sequences&&Number.isInteger(r.durationSec)&&r.durationSec>=0&&r.durationSec<=86400;}
export function readHistory(storage){try{const x=JSON.parse(storage.getItem(HISTORY_KEY)||'[]');return Array.isArray(x)?x.filter(validRecord).slice(0,HISTORY_LIMIT):[];}catch{return [];}}
export function saveHistory(storage,record){if(!validRecord(record))return false;try{const clean={exercise:record.exercise,date:record.date,cycles:record.cycles,observed:record.observed,matched:record.matched,sequences:record.sequences,sequenceMatches:record.sequenceMatches,durationSec:record.durationSec};storage.setItem(HISTORY_KEY,JSON.stringify([clean,...readHistory(storage)].slice(0,HISTORY_LIMIT)));return true;}catch{return false;}}
export function clearHistory(storage){try{storage.removeItem(HISTORY_KEY);return true;}catch{return false;}}
