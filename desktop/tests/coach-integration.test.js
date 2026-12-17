const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=name=>fs.readFileSync(path.join(__dirname,'../app',name),'utf8');
function makeHarness(){
  const ids=[...src('index.html').matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
  class Element{
    constructor(id){this.id=id;this.style={};this.dataset={};this.attrs={};this.children=[];this.textContent='';this.value='';this.paused=false;this.seeking=false;this.classList={add(){},remove(){},toggle(){},contains(){return false;}};this.width=640;this.height=480;this.options=[];}
    append(...items){this.children.push(...items);}
    replaceChildren(...items){this.children=items;}
    setAttribute(k,v){this.attrs[k]=String(v)}
    removeAttribute(k){delete this.attrs[k]}
    addEventListener(){}
    pause(){this.paused=true}
    load(){}
    getContext(){return {clearRect(){}}}
  }
  const nodes=new Map(ids.map(id=>[id,new Element(id)]));nodes.get('tech').value='guardia';nodes.get('mode').value='static';nodes.get('tolerance').value='18';
  const data=new Map();let now=0;
  const ctx={console,performance:{now:()=>now},document:{getElementById:id=>nodes.get(id)||null,createElement:()=>new Element(''),createElementNS:()=>new Element('')},navigator:{},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},setTimeout,clearTimeout,addEventListener(){},KiAiMotionUI:{reset(){},finish(){},frame(){}},Option:Element};
  ctx.window=ctx;vm.createContext(ctx);
  for(const file of ['engine.js','coach-ia.js','app.js'])vm.runInContext(src(file),ctx,{filename:file});
  return {ctx,nodes,run:code=>vm.runInContext(code,ctx),setNow:v=>{now=v}};
}
test('real app uses comparison score and emits one observed correction session',()=>{
  const h=makeHarness();
  h.run("active=true; video.paused=false;frameGeneration=generation;frameEpoch=epoch; session={date:1,tech:'guardia',source:'webcam',frames:0,sum:0};refs={guardia:{angles:Object.fromEntries(E.TECH.guardia.map(k=>[k,100]))}};E.measure=()=>Object.fromEntries(E.TECH.guardia.map(k=>[k,70]));");
  h.setNow(1000);h.run('results({})');
  h.setNow(1375);h.run('results({})');
  h.setNow(1750);h.run('results({})');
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

test('interrupted tracking cannot produce a sustained correction session',()=>{
  const h=makeHarness();
  h.run("active=true;video.paused=false;frameGeneration=generation;frameEpoch=epoch;session={date:1,tech:'guardia',source:'webcam',frames:0,sum:0};refs={guardia:{angles:Object.fromEntries(E.TECH.guardia.map(k=>[k,100]))}};E.measure=()=>Object.fromEntries(E.TECH.guardia.map(k=>[k,70]));");
  for(const t of [1000,2000,3000]){h.setNow(t);h.run('results({})');}
  h.run('finish()');
  assert.equal(h.run('CoachIA.getHistorial().length'),0);
});
