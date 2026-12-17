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
 p.set_content(re.sub(r'<script[^>]*></script>','',(root/'index.html').read_text(encoding='utf-8')).replace('<link rel="stylesheet" href="style.css">','').replace('<link rel="stylesheet" href="coach-ia.css">',''))
 p.add_style_tag(content=(root/'style.css').read_text(encoding='utf-8'))
 p.add_style_tag(content=(root/'coach-ia.css').read_text(encoding='utf-8'))
 p.evaluate("""()=>{const store=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(window.failWrite)throw Error('storage failure');store.set(k,String(v))}}});window.confirm=()=>true;}""")
 for f in ['engine.js','motion.js','motion-ui.js','coach-ia.js','app.js']:p.add_script_tag(content=(root/f).read_text(encoding='utf-8'))
 evidence=root.parent/'dist';evidence.mkdir(exist_ok=True)
 assert p.locator('#homeScreen').is_visible() and not p.locator('#practiceScreen').is_visible()
 assert p.locator('#avatarKai').get_attribute('aria-pressed')=='true'
 assert p.evaluate('!active && stream===null')
 p.screenshot(path=str(evidence/'KiAi-Inicio-Desktop.png'),full_page=True)
 p.set_viewport_size({'width':390,'height':844})
 assert p.evaluate('document.documentElement.scrollWidth<=window.innerWidth+1')
 p.screenshot(path=str(evidence/'KiAi-Inicio-Mobile.png'),full_page=True)
 p.set_viewport_size({'width':1440,'height':1000})
 p.click('#avatarRei');assert 'Soy Rei' in p.locator('#homeGreeting').inner_text()
 p.click('#disciplineYoga');assert 'Práctica libre' in p.locator('#homeDisciplineStatus').inner_text()
 assert p.evaluate("JSON.parse(localStorage.getItem('kiai.home.v1')).avatar==='rei'")
 p.click('#homeStart');assert p.locator('#practiceScreen').is_visible() and not p.locator('#homeScreen').is_visible()
 assert p.locator('#tech').input_value()=='postura' and 'Yoga' in p.locator('#practiceCoach').inner_text()
 assert p.locator('#tech option[value=guardia]').is_disabled()
 assert p.evaluate('!active && stream===null')
 p.evaluate("()=>{window._homeStopped=false;active=true;stream={getTracks:()=>[{stop:()=>{window._homeStopped=true}}]}}")
 p.click('#homeBack');assert p.locator('#homeScreen').is_visible() and p.evaluate('!active && stream===null && window._homeStopped')
 p.click('#disciplineDance');p.click('#homeStart');assert p.locator('#mode').input_value()=='motion' and p.locator('#tech').input_value()=='postura'
 p.click('#homeBack')
 p.click('#disciplineGym');p.click('#homeStart');assert p.locator('#tech').input_value()=='postura' and 'Gimnasio' in p.locator('#practiceCoach').inner_text()
 p.click('#homeBack')
 p.click('#avatarKai');p.click('#disciplineMartial');p.click('#homeStart')
 assert p.locator('#tech').input_value()=='guardia' and not p.locator('#tech option[value=guardia]').is_disabled()
 assert 'Kai' in p.locator('#practiceCoach').inner_text()
 print('PASS home first, responsive layout, avatar persistence, four discipline routes, explicit camera and clean return')
 assert p.locator('#guideTitle').inner_text()=='Guardia';assert p.locator('#guideSteps li').count()==3;print('PASS initial guide');
 assert p.locator('#mode').input_value()=='static';assert p.locator('#staticControls').is_visible();print('PASS static initial mode and app bootstrap')
 # Real Coach UI integration with controlled measurement inputs, never a physical camera test.
 assert p.locator('#nebius-api-key').count()==0 and p.locator('#coach-ia-mode').count()==0
 assert 'Reglas locales' in p.locator('#coach-ia-status-text').inner_text()
 p.evaluate("""()=>{ window._coachOriginalMeasure=E.measure; $('voice').checked=false;
 Object.defineProperty(video,'paused',{configurable:true,get:()=>false});
 active=true; frameGeneration=generation; frameEpoch=epoch; stable.reset();
 refs={guardia:{date:1,angles:Object.fromEntries(E.TECH.guardia.map(k=>[k,100]))}};
 session={date:1,tech:'guardia',source:'video',frames:0,sum:0};
 E.measure=()=>Object.fromEntries(E.TECH.guardia.map(k=>[k,70]));
 results({}); stable.since=performance.now()-1000; results({}); finish(); finish(); }""")
 assert p.locator('#techniqueProgressBar').evaluate('(el)=>el.style.width')=='70%'
 assert p.evaluate('CoachIA.getHistorial().length===1 && CoachIA.getHistorial()[0].score===70')
 p.click('#coach-ia-analyze')
 p.wait_for_function("document.getElementById('analysis-mode').textContent.includes('reglas locales')")
 assert p.locator('#coach-ia-temas').inner_text().strip()
 print('PASS real Coach session, comparison score and analysis')
 # Evidence screenshots contain synthetic test values only, never webcam footage.
 p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
 p.screenshot(path=str(evidence/'KiAi-Coach-synthetic.png'),full_page=True)
 p.evaluate("""()=>{ stable.reset(); session={date:2,tech:'guardia',source:'video',frames:0,sum:0};
 E.measure=()=>Object.fromEntries(E.TECH.guardia.map(k=>[k,100]));
 results({}); finish(); }""")
 assert p.evaluate('CoachIA.getHistorial().length===1')
 p.evaluate("""()=>{ E.measure=window._coachOriginalMeasure; delete window._coachOriginalMeasure; active=false;
 delete video.paused; history=[]; refs={}; showHistory(); write('kiai.history.v1',history);write('kiai.refs.v1',refs);clearFrame();refresh(); }""")
 p.click('#coach-ia-clear')
 assert p.evaluate('CoachIA.getHistorial().length===0')
 assert p.locator('#techniqueProgress').get_attribute('aria-valuenow') is None
 print('PASS clean session creates no false findings; clear resets Coach and score')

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
 # Local reference is separate from the source video and never causes a network request.
 assert p.locator('#referenceEmpty').is_visible() and p.locator('#removeReference').is_disabled()
 assert p.locator('#referenceVideo').get_attribute('src') is None
 p.evaluate("""async()=>{const c=document.createElement('canvas');c.width=64;c.height=64;
 const context=c.getContext('2d');context.fillStyle='#808080';context.fillRect(0,0,64,64);
 const stream=c.captureStream(10);const recorder=new MediaRecorder(stream,{mimeType:'video/webm'});
 const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 await new Promise(resolve=>{recorder.onstop=resolve;recorder.start();setTimeout(()=>{context.fillStyle='#ffffff';context.fillRect(0,0,64,64)},120);setTimeout(()=>recorder.stop(),350)});
 stream.getTracks().forEach(t=>t.stop());
 const dt=new DataTransfer();dt.items.add(new File(chunks,'synthetic-reference.webm',{type:'video/webm'}));
 const input=$('referenceFile');input.files=dt.files;input.dispatchEvent(new Event('change'));}""")
 p.wait_for_function("!document.getElementById('referenceVideo').hidden")
 assert p.locator('#referenceVideo').get_attribute('src').startswith('blob:')
 assert p.locator('#referenceVideo').get_attribute('controls') is not None
 assert p.locator('#video').get_attribute('src') is None
 assert p.locator('#score').inner_text()=='—'
 assert not p.locator('#removeReference').is_disabled()
 p.click('#removeReference')
 assert p.locator('#referenceEmpty').is_visible() and p.locator('#referenceVideo').get_attribute('src') is None
 assert p.locator('#removeReference').is_disabled()
 print('PASS playable local reference, independent source and no scoring; clear resets')
 p.locator('#referenceFile').set_input_files({'name':'invalid.txt','mimeType':'text/plain','buffer':b'not a video'})
 assert 'compatible' in p.locator('#referenceEmpty').inner_text()
 p.locator('#referenceFile').set_input_files({'name':'invalid.webm','mimeType':'video/webm','buffer':b'not a video'})
 p.wait_for_function("document.getElementById('referenceEmpty').textContent.includes('formato')")
 assert p.locator('#referenceVideo').get_attribute('src') is None
 p.select_option('#tech','cross')
 assert 'Cambiaste de ejercicio' in p.locator('#referenceEmpty').inner_text()
 print('PASS invalid type, corrupt file and exercise switch fallback')
 # Verify real DOM display of current/reference differences and occlusion.
 p.select_option('#mode','static');p.select_option('#tech','jab')
 p.evaluate("()=>{current={...angles(0),codoI:120};renderMeasurements('jab',angles(0))}")
 assert p.locator('#tracking').inner_text()=='6/6 ángulos requeridos visibles';assert '120° / ref. 90° (+30°)' in p.locator('#angles').inner_text();assert p.locator('#angles [data-state=different]').count()==1;print('PASS joint comparison and technique coverage')
 p.evaluate("()=>{delete current.codoI;renderMeasurements('jab',angles(0))}")
 assert p.locator('#tracking').inner_text().startswith('5/6');assert 'No visible' in p.locator('#angles').inner_text();assert 'ref.' not in p.locator('#angles').inner_text();print('PASS missing joint suppresses comparison deltas')
 p.select_option('#tech','cross');assert p.locator('#angles').inner_text()=='';assert p.locator('#tracking').inner_text()=='Sin medición actual';print('PASS technique switch invalidates measurement display')
 # Simulate a stalled inference without a webcam or third-party model.
 p.evaluate("""()=>{active=true;sourceKind='video';lastFrame=-1;Object.defineProperties(video,{paused:{configurable:true,get:()=>false},readyState:{configurable:true,get:()=>2},currentTime:{configurable:true,get:()=>1}});pose={send:()=>new Promise(()=>{})};$('score').textContent='100';$('feedback').textContent='Old result';tick(generation)}""")
 p.wait_for_function("document.getElementById('score').textContent==='—'",timeout=2500);assert p.locator('#tracking').inner_text()=='Sin señal';print('PASS stalled inference clears obsolete result')
 p.wait_for_function("document.getElementById('status').textContent.includes('Motor sin respuesta')",timeout=10000);assert p.evaluate('!active && !busy && pose===null');print('PASS stalled inference stops and invalidates engine')
 assert p.evaluate("""async()=>{try{await deadline(new Promise(()=>{}),10,'timeout');return false}catch(e){return e.message==='timeout'}}""");print('PASS deadline rejects unresolved work')
 assert not errors,errors;print('PASS no uncaught JavaScript errors');b.close()
