// Server-side only. No browser bundle, public HTTP route, or automatic invocation.
import { Buffer } from 'node:buffer';

const ENDPOINT = 'https://api.tokenfactory.nebius.com/v1/chat/completions';
const MODEL = 'meta-llama/Meta-Llama-3.1-8B-Instruct-fast';
const TOPICS = Object.freeze({
  guardia: 'guardia básica', jab: 'jab', cross: 'cross',
  patada: 'patada básica', bloqueo: 'bloqueo básico', postura: 'postura general',
});
const MAX_RESPONSE_BYTES = 16384;
const MAX_REQUESTS_PER_PROCESS = 3;
const COOLDOWN_MS = 60000;
const SYSTEM = 'Da consejos generales de técnica y seguridad deportiva. No evalúes ni diagnostiques a una persona. No solicites datos personales ni credenciales. Sé breve, en español.';
const error = code => ({ok:false, code});

async function readBounded(response) {
  if (!response.ok || !response.body) throw Error('provider');
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_RESPONSE_BYTES) throw Error('size');
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_RESPONSE_BYTES) { await reader.cancel(); throw Error('size'); }
      chunks.push(Buffer.from(value));
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } finally { reader.releaseLock(); }
}

export function createGenericAdvice({env=process.env, fetchImpl=globalThis.fetch, now=Date.now}={}) {
  let attempts=0, last=-Infinity, inFlight=false;
  return async function genericAdvice(input) {
    // Reject arbitrary text, session payloads, IDs, images and additional fields.
    if (input === null || typeof input !== 'object' || Array.isArray(input) ||
        Object.getPrototypeOf(input) !== Object.prototype ||
        Reflect.ownKeys(input).length !== 2 ||
        !Object.hasOwn(input,'topic') || !Object.hasOwn(input,'consent') ||
        typeof input.topic !== 'string' || !Object.hasOwn(TOPICS,input.topic))
      return error('INVALID_INPUT');
    if (input.consent !== true) return error('CONSENT_REQUIRED');
    if (env.KIAI_CLOUD_ADVICE_ENABLED !== '1') return error('DISABLED');
    const key=env.KIAI_NEBIUS_API_KEY;
    if (typeof key!=='string' || !key.trim() || /[\r\n]/.test(key)) return error('CONFIG_REQUIRED');
    if (inFlight || attempts>=MAX_REQUESTS_PER_PROCESS || now()-last<COOLDOWN_MS) return error('LOCAL_LIMIT');
    // Exact host and fixed model; no caller-provided URL, prompt, model or credentials.
    inFlight=true; attempts++; last=now();
    const body={model:MODEL, messages:[
      {role:'system',content:SYSTEM},
      {role:'user',content:'Tres recomendaciones generales para practicar '+TOPICS[input.topic]+' de forma segura.'}
    ],max_tokens:180,temperature:0.2};
    try {
      const response=await fetchImpl(ENDPOINT,{
        method:'POST',redirect:'error',credentials:'omit',cache:'no-store',
        signal:AbortSignal.timeout(5000),
        headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify(body),
      });
      const payload=await readBounded(response);
      const text=payload?.choices?.[0]?.message?.content;
      if (typeof text!=='string'||!text.trim()) return error('INVALID_RESPONSE');
      // Provider output is untrusted plain text; never log it or render it as HTML.
      return {ok:true,source:'generic-cloud-advice',text:text.trim().slice(0,1200)};
    } catch { return error('PROVIDER_UNAVAILABLE'); }
    finally { inFlight=false; }
  };
}

// Singleton for a trusted backend; not exported as an HTTP route.
export const genericAdvice = createGenericAdvice();
