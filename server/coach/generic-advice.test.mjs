import test from 'node:test';
import assert from 'node:assert/strict';
import {createGenericAdvice} from './generic-advice.mjs';
const enabled={KIAI_CLOUD_ADVICE_ENABLED:'1',KIAI_NEBIUS_API_KEY:'test-placeholder-only'};
const input={topic:'jab',consent:true};
function fixture(env=enabled, responder=()=>new Response(JSON.stringify({choices:[{message:{content:'Consejo general'}}]}))) {
  const calls=[]; let clock=100000;
  const run=createGenericAdvice({env,now:()=>clock,fetchImpl:async(...args)=>{calls.push(args);return responder(...args)}});
  return {run,calls,tick:()=>{clock+=61000}};
}
test('default denies before network',async()=>{const f=fixture({});assert.equal((await f.run(input)).code,'DISABLED'); assert.equal(f.calls.length,0)});
test('explicit consent required',async()=>{const f=fixture();assert.equal((await f.run({...input,consent:false})).code,'CONSENT_REQUIRED');assert.equal(f.calls.length,0)});
test('unknown free text rejected',async()=>{const f=fixture();assert.equal((await f.run({topic:'private session content',consent:true})).code,'INVALID_INPUT');assert.equal(f.calls.length,0)});
for(const [label,extra] of Object.entries({secret:{apiKey:'fake'},history:{history:[1,2]},camera:{image:'fake'},identity:{userId:'fake'},endpoint:{url:'https://example.invalid'},prompt:{prompt:'fake'}})){
 test('reject '+label,async()=>{const f=fixture();assert.equal((await f.run({...input,...extra})).code,'INVALID_INPUT');assert.equal(f.calls.length,0)});
}
test('missing separate provider key denies',async()=>{const f=fixture({KIAI_CLOUD_ADVICE_ENABLED:'1'});assert.equal((await f.run(input)).code,'CONFIG_REQUIRED');assert.equal(f.calls.length,0)});
test('only fixed generic payload and approved destination',async()=>{const f=fixture();assert.equal((await f.run(input)).ok,true);const [url,opts]=f.calls[0];assert.equal(url,'https://api.tokenfactory.nebius.com/v1/chat/completions');assert.equal(opts.redirect,'error');assert.equal(opts.credentials,'omit');assert.equal(opts.headers.Authorization,'Bearer test-placeholder-only');const b=JSON.parse(opts.body);assert.equal(b.max_tokens,180);assert.equal(b.messages[1].content,'Tres recomendaciones generales para practicar jab de forma segura.');assert.ok(!opts.body.includes('test-placeholder-only'));assert.deepEqual(Object.keys(b).sort(),['max_tokens','messages','model','temperature'])});
test('cooldown and process budget',async()=>{const f=fixture();assert.equal((await f.run(input)).ok,true);assert.equal((await f.run(input)).code,'LOCAL_LIMIT');f.tick();assert.equal((await f.run(input)).ok,true);f.tick();assert.equal((await f.run(input)).ok,true);f.tick();assert.equal((await f.run(input)).code,'LOCAL_LIMIT');assert.equal(f.calls.length,3)});
test('parallel requests limited',async()=>{let done;const f=fixture(enabled,()=>new Promise(r=>done=r));const first=f.run(input);assert.equal((await f.run(input)).code,'LOCAL_LIMIT');done(new Response(JSON.stringify({choices:[{message:{content:'ok'}}]})));assert.equal((await first).ok,true)});
test('error does not echo credential or response',async()=>{const f=fixture(enabled,()=>{throw Error('test-placeholder-only')});assert.deepEqual(await f.run(input),{ok:false,code:'PROVIDER_UNAVAILABLE'})});
test('large response rejected',async()=>{const f=fixture(enabled,()=>new Response('x'.repeat(17000)));assert.equal((await f.run(input)).code,'PROVIDER_UNAVAILABLE')});
