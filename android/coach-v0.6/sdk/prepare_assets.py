#!/usr/bin/env python3
"""Prepare bundled MediaPipe assets; never modify the historical web source."""
import argparse, hashlib, json, shutil, subprocess, tarfile, tempfile, zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent
WEB = ROOT.parent / 'web'
OUT = ROOT / 'generated-assets'
VERSION = '0.10.21'
MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'
REMOTE = "const VERSION='0.10.21',BASE=`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}`,MODEL='" + MODEL + "';"
# Import is relative to src/app.mjs; the WASM/model URLs are resolved against the page.
LOCAL = "const BASE=new URL('../vendor',import.meta.url).href,MODEL=BASE+'/pose_landmarker_lite.task';"
MANIFEST = 'ASSET_SHA256.json'
REQUIRED = ('vendor/vision_bundle.mjs', 'vendor/wasm/vision_wasm_internal.js', 'vendor/wasm/vision_wasm_internal.wasm', 'vendor/wasm/vision_wasm_nosimd_internal.js', 'vendor/wasm/vision_wasm_nosimd_internal.wasm', 'vendor/pose_landmarker_lite.task', 'vendor/package.json')

def one(text, old, new):
    if text.count(old) != 1:
        raise ValueError('Unexpected source version: ' + old[:70])
    return text.replace(old, new)

def source_files(web):
    files = {p.relative_to(web).as_posix(): p.read_bytes() for p in sorted(web.glob('src/*.mjs'))}
    for name in ('index.html', 'style.css'):
        files[name] = (web / name).read_bytes()
    app = files['src/app.mjs'].decode()
    app = one(app, REMOTE, LOCAL)
    app = one(app, 'Necesitás Internet para cargar el modelo.', 'Preparando el modelo incluido en la aplicación.')
    app = one(app, 'Revisá Internet y volvé a intentar.', 'Volvé a iniciar. Si persiste, actualizá Android System WebView.')
    app = one(app, "if(window.KiaiVoice?.speak){try{window.KiaiVoice.speak(message)}catch{}return}", "if(window.KiaiVoice?.speak){try{if(window.KiaiVoice.available())window.KiaiVoice.speak(message)}catch{}return}")
    files['src/app.mjs'] = app.encode()
    guide = files['src/guide.mjs'].decode()
    files['src/guide.mjs'] = one(guide, 'Revisá Internet y volvé a intentar. Si persiste, actualizá Android System WebView.', 'Volvé a iniciar. Si persiste, actualizá Android System WebView.').encode()
    html = files['index.html'].decode()
    html = one(html, 'MOTION COACH · 0.11', 'MOTION COACH · SDK PREVIEW')
    html = one(html, 'Se requiere Internet para cargar MediaPipe y el modelo.', 'El modelo está incluido en esta edición. La voz requiere una voz española sin conexión instalada; si no está disponible, seguí las indicaciones visuales.')
    html = one(html, '<meta charset="utf-8">', '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'wasm-unsafe-eval\'; style-src \'self\'; img-src \'self\' data:; connect-src \'self\'; worker-src \'self\' blob:; frame-src \'none\'; object-src \'none\'; base-uri \'none\'">')
    files['index.html'] = html.encode()
    return files

def hashes(folder):
    return {p.relative_to(folder).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(folder.rglob('*')) if p.is_file() and p.name != MANIFEST}

def write_manifest(folder):
    (folder / MANIFEST).write_text(json.dumps(hashes(folder), indent=2, sort_keys=True)+'\n')

def verify(folder=OUT, web=WEB):
    manifest = json.loads((folder / MANIFEST).read_text())
    if manifest != hashes(folder): raise ValueError('Asset checksum mismatch')
    for path, expected in source_files(web).items():
        if (folder / path).read_bytes() != expected: raise ValueError('Stale generated source: '+path)
    for name in REQUIRED:
        if name not in manifest or (folder/name).stat().st_size == 0: raise ValueError('Missing asset: '+name)
    if json.loads((folder/'vendor/package.json').read_text()).get('version') != VERSION: raise ValueError('Unexpected MediaPipe version')
    for name in REQUIRED:
        if name.endswith('.wasm') and (folder/name).read_bytes()[:4] != b'\0asm': raise ValueError('Invalid WASM: '+name)
    if not zipfile.is_zipfile(folder/'vendor/pose_landmarker_lite.task'): raise ValueError('Invalid model task archive')
    return manifest

def stage_sources(dest, web=WEB):
    for name, data in source_files(web).items():
        p = dest/name; p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(data)

def prepare():
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        tmp = Path(tmp); stage = tmp/'stage'; stage.mkdir(); stage_sources(stage)
        vendor = stage/'vendor'; vendor.mkdir()
        pack = json.loads(subprocess.check_output(['npm','pack','--json','--ignore-scripts','--pack-destination',str(tmp),'@mediapipe/tasks-vision@'+VERSION], text=True))
        if len(pack)!=1 or pack[0]['version']!=VERSION: raise ValueError('Unexpected npm package')
        with tarfile.open(tmp/Path(pack[0]['filename']).name, 'r:gz') as archive:
            for member in archive.getmembers():
                parts = PurePosixPath(member.name).parts
                if not member.isfile() or len(parts)<2 or parts[0]!='package' or '..' in parts: continue
                rel = PurePosixPath(*parts[1:]); name = rel.as_posix()
                if name not in ('vision_bundle.mjs','package.json','README.md') and not name.lower().startswith(('license','notice')) and not (len(rel.parts)==2 and rel.parts[0]=='wasm' and rel.suffix in ('.js','.wasm')): continue
                p=vendor/name; p.parent.mkdir(parents=True,exist_ok=True); p.write_bytes(archive.extractfile(member).read())
        subprocess.run(['curl','--fail','--location','--proto','=https','--proto-redir','=https','--retry','2','--connect-timeout','15','--max-time','180',MODEL,'-o',str(vendor/'pose_landmarker_lite.task')],check=True)
        (vendor/'provenance.json').write_text(json.dumps({'npm':'@mediapipe/tasks-vision@'+VERSION,'npmIntegrity':pack[0].get('integrity'),'modelURL':MODEL,'note':'Hashes record fetched bytes; model hash is not independently pinned yet.'},indent=2)+'\n')
        write_manifest(stage); verify(stage)
        if OUT.exists(): shutil.rmtree(OUT)
        shutil.move(str(stage),OUT)
    print('Prepared and verified', len(verify()), 'asset files')

if __name__=='__main__':
    parser=argparse.ArgumentParser(); parser.add_argument('--verify',action='store_true'); args=parser.parse_args()
    if args.verify: print('Verified',len(verify()),'asset files')
    else: prepare()
