const {test}=require('node:test'),a=require('node:assert/strict'),E=require('../app/engine'),{TimedPosture}=require('../app/timed');
const ref=Object.fromEntries(E.TECH.guardia.map(k=>[k,90]));
const make=()=>new TimedPosture('guardia',ref,5000,18);
function fill(t,fn){for(let i=0;i<20;i++){const v=fn(i);if(v)t.add(v,i*250)}return t.result()}
test('stable reference passes full timed attempt',()=>{let r=fill(make(),()=>ref);a.equal(r.state,'near');a.equal(r.score,100);a.equal(r.valid,20);a.equal(r.matchRate,1)});
test('persistent difference explains joint and direction',()=>{let r=fill(make(),()=>({...ref,codoI:125}));a.equal(r.state,'different');a.equal(r.issues[0].key,'codoI');a.equal(r.issues[0].direction,'higher');a.equal(r.issues[0].meanAbs,35);a.equal(r.issues[0].rate,1)});
test('negative difference',()=>{let r=fill(make(),()=>({...ref,codoI:50}));a.equal(r.issues[0].direction,'lower')});
test('occlusion abstains rather than awarding score',()=>{let r=fill(make(),i=>i<15?ref:{});a.equal(r.state,'insufficient');a.equal(r.score,null)});
test('clustered loss of one second abstains at 80 percent coverage',()=>{let r=fill(make(),i=>i>=8&&i<12?null:ref);a.equal(r.coverage,.8);a.equal(r.state,'insufficient')});
test('scattered losses accepted at threshold',()=>{let r=fill(make(),i=>i%5===0?null:ref);a.equal(r.state,'near');a.equal(r.coverage,.8)});
test('brief errors are tolerated but listed',()=>{let r=fill(make(),i=>i<4?{...ref,codoI:125}:ref);a.equal(r.state,'near');a.equal(r.matchRate,.8);a.equal(r.issues[0].rate,.2)});
test('five bad bins fail',()=>{let r=fill(make(),i=>i<5?{...ref,codoI:125}:ref);a.equal(r.state,'different')});
test('high frame rate cannot inflate coverage',()=>{let t=make();for(let i=0;i<250;i++)t.add(ref,i);a.equal(t.result().valid,1);a.equal(t.result().score,null)});
test('out of window and repeated time ignored',()=>{let t=make();a.equal(t.add(ref,-1),false);a.equal(t.add(ref,5000),false);a.equal(t.add(ref,250),true);a.equal(t.add(ref,0),false);a.equal(t.add(ref,250),false)});
test('reference copied at start',()=>{let mutable={...ref},t=new TimedPosture('guardia',mutable,5000);mutable.codoI=150;a.equal(fill(t,()=>ref).score,100)});
test('invalid reference duration or technique rejected',()=>{a.throws(()=>new TimedPosture('guardia',{},5000));a.throws(()=>new TimedPosture('guardia',ref,1));a.throws(()=>new TimedPosture('__proto__',ref,5000))});

const {GuardWindow,guardSample}=require('../app/timed');
function guardFrame(){const world=[],screen=[];for(const [i,x,y] of [[0,0,0],[11,-.2,.3],[12,.2,.3],[15,-.12,.1],[16,.12,.1]]){world[i]={x,y,z:0};screen[i]={x:.5+x*.5,y:.3+y*.5,visibility:1}}return {world,screen}}
function guardRun(fn){const t=new GuardWindow(5000);for(let i=0;i<20;i++){const {world,screen}=guardFrame();fn(world,screen,i);t.add(world,screen,i*250)}return t.result()}
test('guard no calibration confirms both hand checks',()=>{const r=guardRun(()=>{});a.equal(r.state,'near');a.equal(r.score,100);a.equal(r.issues.length,0)});
test('guard detects one lowered hand',()=>{const r=guardRun(w=>{w[15].y=.9});a.equal(r.state,'different');a.deepEqual(r.issues,[{label:'mano izquierda',rate:1}])});
test('guard distinguishes right hand',()=>{const r=guardRun(w=>{w[16].y=.9});a.equal(r.issues[0].label,'mano derecha')});
test('guard missing face does not score',()=>{const r=guardRun((w,s)=>{s[0].visibility=.2});a.equal(r.state,'insufficient');a.equal(r.score,null);a.equal(r.diagnostics.missing,20)});
test('guard missing hand is not incorrect posture',()=>{const {world,screen}=guardFrame();delete screen[15];a.deepEqual(guardSample(world,screen),{state:'missing',missing:['mano izquierda']})});
test('guard collapsed shoulder projection requires repositioning',()=>{const r=guardRun((w,s)=>{s[11].x=s[12].x});a.equal(r.state,'insufficient');a.equal(r.diagnostics.view,20)});
test('guard rejects nonfinite world positions',()=>{const {world,screen}=guardFrame();world[16].z=NaN;a.equal(guardSample(world,screen).state,'missing')});
test('guard one brief good pose cannot pass full window',()=>{const r=guardRun((w,s,i)=>{if(i<15)w[15].y=.9});a.equal(r.state,'different');a.equal(r.matchRate,.25)});
test('guard rejects long gaps even at coverage threshold',()=>{const r=guardRun((w,s,i)=>{if(i>=8&&i<12)delete s[0]});a.equal(r.coverage,.8);a.equal(r.state,'insufficient')});
test('guard samples relative to body size',()=>{const r=guardRun(w=>{for(const p of w.filter(Boolean)){p.x*=2;p.y*=2;p.z*=2}});a.equal(r.state,'near')});
