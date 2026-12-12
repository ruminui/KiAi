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
