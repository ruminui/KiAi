const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=name=>fs.readFileSync(path.join(__dirname,'../app',name),'utf8');
function makeHarness(data=new Map()){
  const ids=[...src('index.html').matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  class Element{
    constructor(id){this.id=id;this.style={};this.dataset={};this.attrs={};this.children=[];this.textContent='';this.value='';this.paused=false;this.seeking=false;this.classList={add(){},remove(){},toggle(){},contains(){return false;}};this.width=640;this.height=480;this.options=[];}
    append(...items){this.children.push(...items);}
    replaceChildren(...items){this.children=items;}
    setAttribute(k,v){this.attrs[k]=String(v)}
    removeAttribute(k){delete this.attrs[k];if(k==='src'){this.src='';this.currentSrc='';}}
    addEventListener(){}
    pause(){this.paused=true}
    load(){}
    getContext(){return {clearRect(){}}}
  }
  const nodes=new Map(ids.map(id=>[id,new Element(id)]));nodes.get('tech').value='guardia';nodes.get('mode').value='static';nodes.get('tolerance').value='18';
  let now=0;const created=[],revoked=[];
  const ctx={console,URL:{createObjectURL:file=>{const url='blob:reference-'+(created.length+1);created.push({url,file});return url},revokeObjectURL:url=>revoked.push(url)},performance:{now:()=>now},document:{getElementById:id=>nodes.get(id)||null,createElement:()=>new Element(''),createElementNS:()=>new Element('')},navigator:{},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>{if(ctx.failWrite)throw Error('storage failure');data.set(k,v)}},setTimeout,clearTimeout,addEventListener(){},KiAiMotionUI:{reset(){},finish(){},frame(){}},Option:Element};
  ctx.window=ctx;ctx.confirm=()=>true;vm.createContext(ctx);
  for(const file of ['engine.js','coach-ia.js','app.js'])vm.runInContext(src(file),ctx,{filename:file});
  return {ctx,nodes,created,revoked,run:code=>vm.runInContext(code,ctx),setNow:v=>{now=v}};
}
test('real app uses comparison score and emits one observed correction session',()=>{
  const h=makeHarness();
  h.run("active=true; video.paused=false;frameGeneration=generation;frameEpoch=epoch; session={date:1,tech:'guardia',source:'webcam',frames:0,sum:0};refs={guardia:{angles:Object.fromEntries(E.TECH.guardia.map(k=>[k,100]))}};E.measure=()=>Object.fromEntries(E.TECH.guardia.map(k=>[k,70]));");
  h.setNow(1000);h.run('results({})');
  h.setNow(2000);h.run('results({})');
  h.setNow(3000);h.run('results({})');
  assert.equal(h.nodes.get('techniqueProgressBar').style.width,'70%');
  h.run('finish();finish()');
  const hist=h.run('CoachIA.getHistorial()');
  assert.equal(hist.length,1);assert.equal(hist[0].score,70);assert.equal(hist[0].correcciones.length,1);
  assert.equal(h.run('history.length'),1);
});
test('missing landmarks reset score and stale frames cannot emit findings',()=>{
  const h=makeHarness();
  h.run("active=true;video.paused=false;frameGeneration=generation;frameEpoch=epoch;session={date:1,tech:'guardia',source:'webcam',frames:0,sum:0};refs={guardia:{angles:Object.fromEntries(E.TECH.guardia.map(k=>[k,100]))}};");
  h.setNow(1200);h.run('results(null)');
  assert.equal(h.nodes.get('techniqueProgress').attrs['aria-valuenow'],undefined);
  h.run('frameGeneration=-1;results({});finish()');
  assert.equal(h.run('CoachIA.getHistorial().length'),0);
});

test('reference file uses one local blob, without changing measurement source or score',()=>{
  const h=makeHarness();
  h.run("session={frames:2,sum:120,tech:'guardia',source:'webcam'};sourceKind='webcam'; $('score').textContent='60';loadReferenceVideo({name:'sample.webm',size:123,type:'video/webm'})");
  assert.equal(h.created.length,1);
  const ref=h.nodes.get('referenceVideo'),old=h.nodes.get('video');
  assert.equal(ref.src,h.created[0].url);assert.equal(old.src,undefined);assert.equal(ref.hidden,true);
  ref.currentSrc=ref.src;ref.onloadedmetadata();
  assert.equal(ref.hidden,false);assert.equal(h.nodes.get('referenceEmpty').hidden,true);
  assert.equal(h.nodes.get('score').textContent,'60');
  assert.equal(h.run('session.sum'),120);assert.equal(h.run('sourceKind'),'webcam');
  h.nodes.get('removeReference').onclick();
  assert.deepEqual(h.revoked,[h.created[0].url]);assert.equal(ref.src,'');
  assert.equal(ref.hidden,true);assert.equal(h.nodes.get('removeReference').disabled,true);
});
test('invalid reference files do not create objects or alter scoring',()=>{
  const h=makeHarness();
  h.run("loadReferenceVideo({name:'bad.txt',size:32,type:'text/plain'})");
  assert.equal(h.created.length,0);assert.match(h.nodes.get('referenceEmpty').textContent,/compatible/);
  h.run("loadReferenceVideo({name:'bad.webm',size:0,type:'video/webm'})");
  assert.equal(h.created.length,0);
});
test('replacement and decoder failure revoke each object exactly once',()=>{
  const h=makeHarness();
  h.run("loadReferenceVideo({name:'one.mp4',size:123,type:''})");
  const ref=h.nodes.get('referenceVideo');const stale=ref.onloadedmetadata;
  h.run("loadReferenceVideo({name:'two.webm',size:123,type:'video/webm'})");
  assert.equal(h.created.length,2);assert.deepEqual(h.revoked,[h.created[0].url]);
  stale();assert.equal(ref.hidden,true);
  ref.currentSrc=ref.src;ref.onerror();
  assert.deepEqual(h.revoked,h.created.map(i=>i.url));
  assert.match(h.nodes.get('referenceEmpty').textContent,/formato/);
  h.run('clearReferenceVideo()');assert.equal(h.revoked.length,2);
});

test('streak uses local calendar days and handles month and year boundaries',()=>{
  const h=makeHarness();
  assert.equal(h.run('localDayKey(new Date(2026,0,1,0,15),-1)'),'2025-12-31');
  assert.equal(h.run('localDayKey(new Date(2026,11,17,23,45))'),'2026-12-17');
  assert.equal(h.run('localDayKey(new Date(2024,2,1,12),-1)'),'2024-02-29');
  h.run('incrementStreak();incrementStreak()');
  assert.equal(h.run('loadStreak()'),1);
  h.run("write('kiai.streak.v1',{lastDate:localDayKey(new Date(),-1),count:3});incrementStreak()");
  assert.equal(h.run('loadStreak()'),4);
});

test('coach corrections survive reload and clearing persists locally',()=>{
  const storage=new Map(),h=makeHarness(storage);
  h.run("session={date:1,tech:'guardia',source:'webcam',frames:2,sum:140,coachIssues:new Map([['codoI',{key:'codoI',delta:30}]])};finish()");
  assert.equal(h.run('CoachIA.getHistorial().length'),1);
  const reopened=makeHarness(storage);
  assert.equal(reopened.run('CoachIA.getHistorial().length'),1);
  assert.equal(reopened.run('CoachIA.getHistorial()[0].score'),70);
  assert.equal(reopened.run('CoachIA.getHistorial()[0].timestamp'),h.run('CoachIA.getHistorial()[0].timestamp'));
  reopened.run("CoachIA.importarDatos({historialFeedback:[{tecnica:'guardia',feedback:'Diferencia',correcciones:['Codo'],timestamp:1234}]})");
  assert.equal(reopened.run('CoachIA.getHistorial()[0].timestamp'),1234);
  reopened.nodes.get('coach-ia-clear').onclick();
  assert.equal(makeHarness(storage).run('CoachIA.getHistorial().length'),0);
});

test('cancelling coach history deletion preserves corrections',()=>{
  const h=makeHarness();
  h.run("CoachIA.agregarFeedback({tecnica:'guardia',feedback:'Diferencia',correcciones:['Codo']});persistCoachHistory();confirm=()=>false");
  h.nodes.get('coach-ia-clear').onclick();
  assert.equal(h.run('CoachIA.getHistorial().length'),1);
});

test('failed persistent coach deletion retains the existing corrections',()=>{
  const h=makeHarness();
  h.run("CoachIA.agregarFeedback({tecnica:'guardia',feedback:'Diferencia',correcciones:['Codo']});persistCoachHistory();window.failWrite=true");
  h.nodes.get('coach-ia-clear').onclick();
  assert.equal(h.run('CoachIA.getHistorial().length'),1);
  assert.match(h.nodes.get('status').textContent,/conserva/);
});
