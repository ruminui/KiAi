"""DOM integration in real Chromium with synthetic angular inputs; no camera or MediaPipe.
Uses about:blank and injects local files because network navigation is blocked in build sandbox."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re, os, shutil
root=Path(__file__).resolve().parents[1]/'app'
with sync_playwright() as w:
 binary=os.environ.get('KIAI_CHROMIUM') or shutil.which('chromium')
 b=w.chromium.launch(**({'executable_path':binary} if binary else {}),headless=True,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_content(re.sub(r'<script[^>]*></script>','',(root/'index.html').read_text(encoding='utf-8')).replace('<link rel="stylesheet" href="style.css">',''))
 p.add_style_tag(content=(root/'style.css').read_text(encoding='utf-8'))
 p.evaluate("""()=>{const store=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(window.failWrite)throw Error('storage failure');store.set(k,String(v))}}});window.confirm=()=>true;}""")
 for f in ['engine.js','motion.js','motion-ui.js','timed.js','app.js']:p.add_script_tag(content=(root/f).read_text(encoding='utf-8'))
 assert p.locator('#guideTitle').inner_text()=='Guardia';assert p.locator('#guideSteps li').count()==3;print('PASS initial guide');
 assert p.locator('#mode').input_value()=='static';assert p.locator('#staticControls').is_visible();print('PASS static initial mode and app bootstrap')
 p.select_option('#mode','motion');p.select_option('#tech','jab');assert p.locator('#motionControls').is_visible();assert not p.locator('#staticControls').is_visible();print('PASS mode switch');assert p.locator('#guideTitle').inner_text()=='Jab';assert 'ciclo completo' in p.locator('#guideMode').inner_text();print('PASS dynamic guide')
 p.evaluate("""()=>{window.angles=v=>Object.fromEntries(KiAi.TECH.jab.map((k,i)=>[k,90+(i===0?v:0)]));window.push=(v,t)=>KiAiMotionUI.frame(angles(v),t,'video',()=>{});push(0,0)}""")
 p.click('#recordMotion');p.evaluate('()=>{for(let i=0;i<=20;i++)push(60*(1-Math.abs(i-10)/10),100+i*100)}');p.click('#recordMotion');assert 'Referencia:' in p.locator('#motionRef').inner_text();print('PASS reference recording and save')
 p.evaluate('()=>{for(let t=2400;t<=2700;t+=100)push(0,t);for(let i=0;i<=20;i++)push(60*(1-Math.abs(i-10)/10),2800+i*100);for(let t=4900;t<=5200;t+=100)push(0,t)}');assert p.locator('#reps').inner_text()=='1';assert p.locator('#matches').inner_text()=='1';print('PASS one completed cycle shown and classified')
 p.evaluate("()=>{for(let t=5300;t<=5600;t+=100)push(0,t);push(40,5700);KiAiMotionUI.frame({},5800,'video',()=>{});push(0,5900)}");assert p.locator('#reps').inner_text()=='1';print('PASS occlusion does not increment count')
 p.select_option('#mode','static');assert '1 ciclos' in p.locator('#motionHistory').inner_text();print('PASS switching mode persists session')
 with p.expect_download() as d:p.click('#exportMotion')
 assert d.value.suggested_filename=='KiAi-movimientos.json';print('PASS export movements')
 p.locator('#importMotion').set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{}'});p.wait_for_function("document.getElementById('status').textContent.includes('inválido')");print('PASS invalid import rejected')
 # Privacy controls: cancel, fail without losing data, then clear history only.
 p.evaluate("()=>{window.confirm=()=>false}");p.click('#clearMotionHistory');assert '1 ciclos' in p.locator('#motionHistory').inner_text();print('PASS motion history deletion can be cancelled')
 p.evaluate("()=>{window.confirm=()=>true;window.failWrite=true}");p.click('#clearMotionHistory');assert '1 ciclos' in p.locator('#motionHistory').inner_text();assert 'No se pudo borrar' in p.locator('#motionHistoryNotice').inner_text();print('PASS failed motion history deletion preserves data')
 p.evaluate("()=>{window.failWrite=false}");p.click('#clearMotionHistory');assert 'Sin sesiones' in p.locator('#motionHistory').inner_text();assert p.evaluate("JSON.parse(localStorage.getItem('kiai.motion.v1')).history.length===0");print('PASS motion history deleted and persisted')
 p.evaluate("()=>{refs={jab:{date:1,angles:angles(0)}};write('kiai.refs.v1',refs);history=[{date:1,tech:'jab',source:'video',frames:1,score:100}];write('kiai.history.v1',history);showHistory()}");p.click('#clearHistory');assert 'Sin sesiones' in p.locator('#history').inner_text();assert p.evaluate("JSON.parse(localStorage.getItem('kiai.history.v1')).length===0 && !!JSON.parse(localStorage.getItem('kiai.refs.v1')).jab");print('PASS posture history deletion preserves references')
 p.select_option('#mode','motion');assert 'Referencia:' in p.locator('#motionRef').inner_text();p.click('#removeMotion');assert 'Sin referencia' in p.locator('#motionRef').inner_text();print('PASS reference removal')
 # Exercise schematics are available without the model, independent of grading.
 for technique in ['guardia','jab','cross','patada','bloqueo','postura']:
  p.select_option('#tech',technique);assert p.locator('#guideFigure line').count()==13;assert p.locator('#guidePhase').inner_text().startswith('1/3');assert p.locator('#guidePrev').is_disabled()
  before=p.locator('#guideFigure').inner_html();p.click('#guideNext');assert p.locator('#guidePhase').inner_text().startswith('2/3');assert p.locator('#guideFigure').inner_html()!=before
  p.click('#guideNext');assert p.locator('#guideNext').is_disabled();p.click('#guidePrev');assert p.locator('#guidePhase').inner_text().startswith('2/3')
  assert p.locator('#score').inner_text()=='—'
 print('PASS six exercise schematics, navigation and grading isolation')
 p.select_option('#tech','jab');assert p.locator('#guidePhase').inner_text().startswith('1/3');print('PASS changing technique resets guide phase')
 # Verify real DOM display of current/reference differences and occlusion.
 p.select_option('#mode','static');p.select_option('#tech','jab')
 p.evaluate("()=>{current={...angles(0),codoI:120};renderMeasurements('jab',angles(0))}")
 assert p.locator('#tracking').inner_text()=='6/6 ángulos requeridos visibles';assert '120° / ref. 90° (+30°)' in p.locator('#angles').inner_text();assert p.locator('#angles [data-state=different]').count()==1;print('PASS joint comparison and technique coverage')
 p.evaluate("()=>{delete current.codoI;renderMeasurements('jab',angles(0))}")
 assert p.locator('#tracking').inner_text().startswith('5/6');assert 'No visible' in p.locator('#angles').inner_text();assert 'ref.' not in p.locator('#angles').inner_text();print('PASS missing joint suppresses comparison deltas')
 p.select_option('#tech','cross');assert p.locator('#angles').inner_text()=='';assert p.locator('#tracking').inner_text()=='Sin medición actual';print('PASS technique switch invalidates measurement display')
 # Timed static posture: simulate the clock and angular samples, not the camera.
 p.select_option('#mode','static');p.select_option('#tech','jab');p.select_option('#timedDuration','5')
 p.evaluate("""()=>{refs={};active=true;sourceKind='webcam';Object.defineProperty(video,'paused',{configurable:true,get:()=>false});timedControls()}""")
 assert p.locator('#timedStart').is_disabled();assert 'Primero calibrá' in p.locator('#timedHint').inner_text();print('PASS timed assessment requires reference')
 p.evaluate("""()=>{refs={jab:{date:1,angles:angles(0)}};timedControls()}""")
 p.click('#timedStart');assert 'Preparación:' in p.locator('#timedClock').inner_text();assert p.locator('#timedStart').is_disabled()
 p.evaluate("""()=>{clearInterval(timedInterval);let start=timed.start;timedPulse(start);const measure=E.measure;try{E.measure=()=>angles(0);frameGeneration=generation;frameEpoch=epoch;frameWallTime=start-1;results({});if(timed.attempt.bins.some(Boolean))throw Error('preparation sampled');for(let i=0;i<20;i++){frameWallTime=start+i*250;results({})}}finally{E.measure=measure}timedPulse(start+5000)}""")
 assert 'Bien: postura próxima' in p.locator('#timedResult').inner_text();assert '20/20' in p.locator('#timedCoverage').inner_text();assert 'temporizador' in p.locator('#history').inner_text();print('PASS timed positive result and history')
 p.click('#timedStart');p.evaluate("""()=>{clearInterval(timedInterval);let start=timed.start;for(let i=0;i<20;i++)timed.attempt.add(angles(35),i*250);timedPulse(start+5000)}""")
 assert 'Necesita correcciones' in p.locator('#timedResult').inner_text();assert 'codo izquierdo' in p.locator('#timedCorrections').inner_text();print('PASS timed negative result and specific correction')
 p.click('#timedStart');p.evaluate("""()=>{clearInterval(timedInterval);let start=timed.start;timed.attempt.add(angles(0),0);timedPulse(start+5000)}""")
 assert 'No evaluable' in p.locator('#timedResult').inner_text();assert p.locator('#timedCorrections li').count()==0;print('PASS low visibility abstains')
 p.click('#timedStart');p.click('#timedCancel');assert 'cancelada' in p.locator('#timedResult').inner_text();assert p.evaluate('timed===null');print('PASS timed cancellation')
 p.click('#timedStart');p.select_option('#tech','cross');assert p.evaluate('timed===null');assert p.locator('#timedStart').is_disabled();print('PASS technique change cancels timed attempt')
 p.evaluate("()=>{active=false;sourceKind=null;timedControls()}")
 # Reference-free guard: real controller with synthetic face/shoulder/hand points.
 p.select_option('#tech','guardia')
 p.evaluate("""()=>{refs={};active=true;sourceKind='webcam';timedControls();window.guardInput=bad=>{const world=[],screen=[];for(const [i,x,y] of [[0,0,0],[11,-.2,.3],[12,.2,.3],[15,-.12,bad?.9:.1],[16,.12,.1]]){world[i]={x,y,z:0};screen[i]={x:.5+x*.5,y:.3+y*.5,visibility:1}}return {poseWorldLandmarks:world,poseLandmarks:screen}};window.guardAttempt=bad=>{clearInterval(timedInterval);const start=timed.start;frameGeneration=generation;frameEpoch=epoch;for(let i=0;i<20;i++){frameWallTime=start+i*250;results(guardInput(bad))}timedPulse(start+5000)}}""")
 assert not p.locator('#timedStart').is_disabled();assert 'sin calibración' in p.locator('#timedHint').inner_text();p.click('#timedStart');p.evaluate('()=>guardAttempt(false)');assert 'ambas manos cumplieron' in p.locator('#timedResult').inner_text();assert 'criterios básicos' in p.locator('#history').inner_text();print('PASS basic guard without calibration')
 p.click('#timedStart');p.evaluate('()=>guardAttempt(true)');assert 'Necesita ajustes' in p.locator('#timedResult').inner_text();assert 'mano izquierda' in p.locator('#timedCorrections').inner_text();print('PASS guard explains specific hand')
 p.evaluate("""()=>{frameGeneration=generation;frameEpoch=epoch;results({})}""");assert 'Falta detectar: cara' in p.locator('#guardDiagnostic').inner_text();print('PASS guard visibility diagnostic')
 p.evaluate("()=>{active=false;sourceKind=null;timedControls()}")
 # Simulate a stalled inference without a webcam or third-party model.
 p.evaluate("""()=>{active=true;sourceKind='video';lastFrame=-1;Object.defineProperties(video,{paused:{configurable:true,get:()=>false},readyState:{configurable:true,get:()=>2},currentTime:{configurable:true,get:()=>1}});pose={send:()=>new Promise(()=>{})};$('score').textContent='100';$('feedback').textContent='Old result';tick(generation)}""")
 p.wait_for_function("document.getElementById('score').textContent==='—'",timeout=2500);assert p.locator('#tracking').inner_text()=='Sin señal';print('PASS stalled inference clears obsolete result')
 p.wait_for_function("document.getElementById('status').textContent.includes('Motor sin respuesta')",timeout=10000);assert p.evaluate('!active && !busy && pose===null');print('PASS stalled inference stops and invalidates engine')
 assert p.evaluate("""async()=>{try{await deadline(new Promise(()=>{}),10,'timeout');return false}catch(e){return e.message==='timeout'}}""");print('PASS deadline rejects unresolved work')
 assert not errors,errors;print('PASS no uncaught JavaScript errors');b.close()
