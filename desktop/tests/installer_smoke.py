"""Installer integration test on an ephemeral Windows CI runner.
Uses a disposable LOCALAPPDATA directory and a version-specific desktop shortcut.
Never run on a personal machine; does not test a physical camera."""
import hashlib, json, os, subprocess, tempfile
from pathlib import Path
if os.environ.get('GITHUB_ACTIONS')!='true' or os.name!='nt':
 raise RuntimeError('Run only on an ephemeral Windows GitHub Actions runner')
root=Path(__file__).resolve().parents[1]
installer=root/'dist'/'Instalar.exe'
version='0.3.4'
def ps(script,env=None):
 return subprocess.check_output(['powershell.exe','-NoProfile','-NonInteractive','-Command',script],env=env,text=True).strip()
desktop=Path(ps("[Environment]::GetFolderPath('DesktopDirectory')"))
shortcut=desktop/('KiAi Desktop '+version+'.lnk')
if shortcut.exists(): raise RuntimeError('Existing shortcut; refusing to overwrite')
with tempfile.TemporaryDirectory(prefix='kiai-install-test-') as tmp:
 env={**os.environ,'LOCALAPPDATA':tmp}
 target=Path(tmp)/'KiAiDesktop'/version/'KiAi.exe'
 def install():
  return subprocess.run([str(installer)],input='\n',text=True,capture_output=True,env=env,timeout=30)
 def hashfile(p): return hashlib.sha256(p.read_bytes()).hexdigest()
 try:
  r=install()
  assert r.returncode==0,(r.stdout,r.stderr)
  assert target.is_file() and hashfile(target)==hashfile(installer)
  assert shortcut.is_file()
  env['KIAI_TEST_SHORTCUT']=str(shortcut)
  info=json.loads(ps("$s=(New-Object -ComObject WScript.Shell).CreateShortcut($env:KIAI_TEST_SHORTCUT); @{target=$s.TargetPath;work=$s.WorkingDirectory}|ConvertTo-Json -Compress",env))
  assert os.path.samefile(info['target'],target) and os.path.samefile(info['work'],target.parent),info
  print('PASS installation and shortcut in disposable user directory')
  r=install();assert r.returncode==0,(r.stdout,r.stderr)
  assert hashfile(target)==hashfile(installer)
  print('PASS idempotent installation')
  # Only the disposable copy is altered to verify fail-closed behavior.
  target.write_bytes(b'conflicting disposable test executable')
  before=hashfile(target);r=install()
  assert r.returncode!=0 and hashfile(target)==before,(r.stdout,r.stderr)
  print('PASS existing different executable not overwritten')
 finally:
  if shortcut.exists(): shortcut.unlink()
