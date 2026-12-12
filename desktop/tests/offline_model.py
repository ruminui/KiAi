"""Test actual embedded model initialization and blank-frame inference without external HTTP.
No human body or webcam is used; this is not a tracking accuracy test."""
import hashlib, json, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
exe=root/'dist'/'KiAi.exe'
origin='http://127.0.0.1:18743'
proc=subprocess.Popen([str(exe),'--no-browser'])
try:
 for _ in range(80):
  if proc.poll() is not None: raise RuntimeError('Server exited')
  try:
   with urllib.request.urlopen(origin+'/health',timeout=1) as res:
    if res.read()==b'KIAI_DESKTOP_0.3.4': break
  except OSError: pass
  time.sleep(.25)
 else: raise RuntimeError('Server did not start')
 with urllib.request.urlopen(origin+'/pose/manifest.json') as r: manifest=json.load(r)
 assert manifest['version']=='0.5.1675469404'
 assert len(manifest['files'])==13
 for name,info in manifest['files'].items():
  with urllib.request.urlopen(origin+'/pose/'+name) as r: data=r.read()
  assert len(data)==info['bytes'] and hashlib.sha256(data).hexdigest()==info['sha256'],name
 print('PASS embedded asset hashes')
 with sync_playwright() as w:
  browser=w.chromium.launch(headless=True,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=browser.new_page()
  blocked=[]
  def route(r):
   if r.request.url.startswith(origin+'/'): r.continue_()
   elif r.request.url.startswith(('blob:','data:')): r.continue_()
   else: blocked.append(r.request.url);r.abort()
  page.route('**/*',route)
  page.goto(origin+'/')
  page.evaluate("""async()=>{const p=await model(); const c=document.createElement('canvas'); c.width=640;c.height=480;const ctx=c.getContext('2d');ctx.fillStyle='black';ctx.fillRect(0,0,640,480);await deadline(p.send({image:c}),30000,'Blank-frame inference timed out');}""")
  assert not blocked,blocked
  print('PASS actual local pose initialization and blank inference, no external network requests')
  browser.close()
finally:
 proc.terminate()
 try: proc.wait(timeout=5)
 except subprocess.TimeoutExpired: proc.kill();proc.wait()
