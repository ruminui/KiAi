import struct as S, hashlib as H, zlib, zipfile, pathlib, subprocess, os, collections
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa, padding
from datetime import datetime, timezone, timedelta
P=pathlib.Path('/mnt/data'); W=P/'KIAI_Coach_v12/web'; O=P/'kiai_coach_v12_build'
p16=lambda *v:S.pack('<'+'H'*len(v),*v)
p32=lambda *v:S.pack('<'+'I'*len(v),*v)
def uleb(v):
 b=bytearray()
 while v>=128:b.append((v&127)|128);v>>=7
 b.append(v);return bytes(b)
def mutf(s):
 v=s.encode('utf-16-le','surrogatepass'); r=bytearray()
 for (x,) in S.iter_unpack('<H',v):
  if 1<=x<=127:r.append(x)
  elif x<=2047:r.extend((192|(x>>6),128|(x&63)))
  else:r.extend((224|(x>>12),128|((x>>6)&63),128|(x&63)))
 return uleb(len(v)//2)+r+b'\0'
html=(W/'index.html').read_text().replace('<link rel="stylesheet" href="./style.css">','<style>'+ (W/'style.css').read_text()+'</style>')
js='\n'.join((W/'src'/n).read_text() for n in ['motion.mjs','guide.mjs','progress.mjs','posture.mjs','app.mjs'])
import re
js=re.sub(r'^import .*?;\s*$', '',js,flags=re.M);js=re.sub(r'^export\s+', '',js,flags=re.M)
# No local bundled model: pinned public CDN, loaded on demand.
js=js.replace("LOCAL=location.hostname==='appassets.androidplatform.net'","LOCAL=false")
js="window.KiaiVoice={speak:(s)=>prompt('kiai:speak',s),stop:()=>prompt('kiai:stop','')};\n"+js
html=html.replace('<script type="module" src="./src/app.mjs"></script>','<script type="module">\n'+js.replace('</script','<\\/script')+'\n</script>')
html=html.replace('PROTOTIPO 0.2','ANDROID TEST 0.2.1').replace('Sin grabar ni enviar video. Se conservan únicamente ángulos de referencia en el dispositivo.','Procesamiento corporal en el dispositivo. Requiere Internet para descargar el motor y modelo. No se guarda video.').replace('Exportar JSON','Exportar JSON (web)').replace('Importar JSON','Importar JSON (web)')
html=html.replace('<div class="controls"><button id="exportRef"','<div class="controls" style="display:none"><button id="exportRef"') # file chooser unavailable in test shell
# Native DEX emitter; all instruction references resolved after sorting ID pools.
A='Lcom/kiai/coach/MainActivity;'; C='Lcom/kiai/coach/CameraChrome;'; Act='Landroid/app/Activity;'; Obj='Ljava/lang/Object;'; WC='Landroid/webkit/WebChromeClient;'; WV='Landroid/webkit/WebView;'; WS='Landroid/webkit/WebSettings;'; Str='Ljava/lang/String;'; SA='[Ljava/lang/String;'; B='Landroid/os/Bundle;'; PR='Landroid/webkit/PermissionRequest;'; URI='Landroid/net/Uri;'; TTS='Landroid/speech/tts/TextToSpeech;'; LI='Landroid/speech/tts/TextToSpeech$OnInitListener;'; Loc='Ljava/util/Locale;'; JPR='Landroid/webkit/JsPromptResult;'; JR='Landroid/webkit/JsResult;'; CB='Landroid/webkit/ValueCallback;'
strings=set(); types=set(); protos=set(); methods=set(); fields=set(); classes=[]
def st(s):strings.add(s);return s
def ty(t):types.add(t);st(t);return t
def proto(ret,args):
 ty(ret); [ty(t) for t in args]; p=(ret,tuple(args));protos.add(p);st(''.join(t[0] if len(t)==1 else 'L' for t in (ret,*args)));return p
def meth(c,n,r,*args):ty(c);st(n);p=proto(r,args);m=(c,n,p);methods.add(m);return m
def field(c,n,t):ty(c);ty(t);st(n);f=(c,n,t);fields.add(f);return f
web=field(A,'web',WV); voice=field(A,'voice',TTS); owner=field(C,'owner',A)
class Code:
 def __init__(self,regs,ins):self.regs=regs;self.ins=ins;self.out=0;self.a=[]
 def emit(self,*x):self.a.append(('raw',x));return self
 def label(self,n):self.a.append(('label',n));return self
 def inv(self,kind,m,*r):self.out=max(self.out,len(r));self.a.append(('invoke',(kind,m,r)));return self
 def cs(self,r,s):self.a.append(('str',(r,st(s))));return self
 def ni(self,r,t):self.a.append(('type',(0x22,r,ty(t))));return self
 def arr(self,d,s,t):self.a.append(('type',(0x23,d|(s<<4),ty(t))));return self
 def get(self,d,o,f):self.a.append(('field',(0x54,d|(o<<4),f)));return self
 def put(self,v,o,f):self.a.append(('field',(0x5b,v|(o<<4),f)));return self
 def c(self,r,n):return self.emit(0x12|(r<<8)|((n&15)<<12)) if -8<=n<=7 else self.emit(0x13|(r<<8),n&65535)
 def obj(self,r):return self.emit(0x0c|(r<<8))
 def res(self,r):return self.emit(0x0a|(r<<8))
 def aput(self,v,a,i):return self.emit(0x4d|(v<<8),a|(i<<8))
 def br(self,op,r,l):self.a.append(('branch',(op,r,l)));return self
 def ret(self):return self.emit(0x0e)
 def retv(self,r):return self.emit(0x0f|(r<<8))
 def enc(self):
  buf=[];labs={};fix=[]
  for op,v in self.a:
   if op=='label':labs[v]=len(buf)
   elif op=='raw':buf.extend(v)
   elif op=='invoke':
    kind,m,r=v; rr=list(r)+[0]*(5-len(r));buf.extend([kind|(len(r)<<12)|(rr[4]<<8),MI[m],rr[0]|rr[1]<<4|rr[2]<<8|rr[3]<<12])
   elif op=='str':r,s=v;buf.extend([0x1a|(r<<8),SI[s]])
   elif op=='type':o,r,t=v;buf.extend([o|(r<<8),TI[t]])
   elif op=='field':o,r,f=v;buf.extend([o|(r<<8),FI[f]])
   elif op=='branch':o,r,l=v;fix.append((len(buf),l));buf.extend([o|(r<<8),0])
  for i,l in fix:buf[i+1]=(labs[l]-i)&65535
  return p16(self.regs,self.ins,self.out,0)+p32(0,len(buf))+p16(*buf)
V=0x6e; D=0x70; SU=0x6f
# constructors
ac=Code(1,1).inv(D,meth(Act,'<init>','V'),0).ret()
cc=Code(2,2).inv(D,meth(WC,'<init>','V'),0).put(1,0,owner).ret()
# MainActivity.onCreate: v6=this,v7=bundle
c=Code(8,2).inv(SU,meth(Act,'onCreate','V',B),6,7)
c.ni(0,TTS).inv(D,meth(TTS,'<init>','V','Landroid/content/Context;',LI),0,6,6).put(0,6,voice)
c.ni(0,WV).inv(D,meth(WV,'<init>','V','Landroid/content/Context;'),0,6).put(0,6,web).inv(V,meth(Act,'setContentView','V','Landroid/view/View;'),6,0)
c.inv(V,meth(WV,'getSettings',WS),0).obj(1).c(2,1)
for n in ['setJavaScriptEnabled','setDomStorageEnabled']:c.inv(V,meth(WS,n,'V','Z'),1,2)
c.c(2,0)
for n in ['setAllowFileAccess','setAllowContentAccess','setMediaPlaybackRequiresUserGesture','setSupportMultipleWindows']:c.inv(V,meth(WS,n,'V','Z'),1,2)
c.c(2,1).inv(V,meth(WS,'setMixedContentMode','V','I'),1,2) # NEVER_ALLOW=1
c.ni(1,C).inv(D,meth(C,'<init>','V',A),1,6).inv(V,meth(WV,'setWebChromeClient','V',WC),0,1)
# loadDataWithBaseURL takes 5 args plus receiver, use invoke-virtual/range 0x74 with v0..v5
c.cs(1,'https://kiai.local/').cs(2,html).cs(3,'text/html').cs(4,'UTF-8').c(5,0)
loadm=meth(WV,'loadDataWithBaseURL','V',Str,Str,Str,Str,Str)
c.a.append(('range',(0x74,loadm,0,6)));c.out=max(c.out,6)
c.cs(1,'android.permission.CAMERA').inv(V,meth(Act,'checkSelfPermission','I',Str),6,1).res(2).br(0x38,2,'done').c(2,1).arr(3,2,SA).c(2,0).aput(1,3,2).c(2,10).inv(V,meth(Act,'requestPermissions','V',SA,'I'),6,3,2).label('done').ret()
# patch range encoding in Code.enc via separate direct implementation extension
old=Code.enc
def enc(self):
 if not any(op=='range' for op,v in self.a):return old(self)
 self.a=[('raw',(op|(n<<8),MI[m],first)) if k=='range' else (k,v) for k,v in self.a for op,m,first,n in ([v] if k=='range' else [(0,None,0,0)])];return old(self)
Code.enc=enc
# TTS initialization
init=Code(5,2).br(0x39,4,'end').get(0,3,voice).br(0x38,0,'end').ni(1,Loc).cs(2,'es').inv(D,meth(Loc,'<init>','V',Str),1,2).inv(V,meth(TTS,'setLanguage','I',Loc),0,1).label('end').ret()
# lifecycle
pause=Code(4,1).get(0,3,web).br(0x38,0,'voice').cs(1,"document.getElementById('stop')?.click()").c(2,0).inv(V,meth(WV,'evaluateJavascript','V',Str,CB),0,1,2).inv(V,meth(WV,'onPause','V'),0).label('voice').get(0,3,voice).br(0x38,0,'super').inv(V,meth(TTS,'stop','I'),0).label('super').inv(SU,meth(Act,'onPause','V'),3).ret()
resume=Code(2,1).inv(SU,meth(Act,'onResume','V'),1).get(0,1,web).br(0x38,0,'end').inv(V,meth(WV,'onResume','V'),0).label('end').ret()
destroy=Code(2,1).get(0,1,voice).br(0x38,0,'web').inv(V,meth(TTS,'stop','I'),0).inv(V,meth(TTS,'shutdown','V'),0).label('web').get(0,1,web).br(0x38,0,'end').inv(V,meth(WV,'destroy','V'),0).label('end').inv(SU,meth(Act,'onDestroy','V'),1).ret()
# Permission request: only secure app origin and only camera, no microphone.
perm=Code(6,2).inv(V,meth(PR,'getOrigin',URI),5).obj(0).br(0x38,0,'deny').inv(V,meth(URI,'getScheme',Str),0).obj(1).cs(2,'https').inv(V,meth(Str,'equals','Z',Obj),2,1).res(1).br(0x38,1,'deny').inv(V,meth(URI,'getHost',Str),0).obj(1).cs(2,'kiai.local').inv(V,meth(Str,'equals','Z',Obj),2,1).res(1).br(0x38,1,'deny').get(0,4,owner).cs(1,'android.permission.CAMERA').inv(V,meth(Act,'checkSelfPermission','I',Str),0,1).res(2).br(0x39,2,'deny').c(2,1).arr(3,2,SA).cs(1,'android.webkit.resource.VIDEO_CAPTURE').c(2,0).aput(1,3,2).inv(V,meth(PR,'grant','V',SA),5,3).ret().label('deny').inv(V,meth(PR,'deny','V'),5).ret()
# onJsPrompt params v5=this,v6=web,v7=url,v8=message,v9=defaultValue,v10=result
prompt=Code(11,6).br(0x38,7,'reject').cs(0,'https://kiai.local/').inv(V,meth(Str,'startsWith','Z',Str),7,0).res(0).br(0x38,0,'reject').get(0,5,owner).get(0,0,voice).br(0x38,0,'reject').cs(1,'kiai:speak').inv(V,meth(Str,'equals','Z',Obj),1,8).res(1).br(0x38,1,'stop').br(0x38,9,'reject').inv(V,meth(Str,'length','I'),9).res(1).c(2,200).br(0x34,2|(1<<4),'reject') # if-lt 200,len
prompt.c(1,0).c(2,0).cs(3,'kiai-feedback').inv(V,meth(TTS,'speak','I',Str,'I',B,Str),0,9,1,2,3).br(0x38,1,'confirm').label('stop').cs(1,'kiai:stop').inv(V,meth(Str,'equals','Z',Obj),1,8).res(1).br(0x38,1,'reject').inv(V,meth(TTS,'stop','I'),0).label('confirm').cs(0,'').inv(V,meth(JPR,'confirm','V',Str),10,0).c(0,1).retv(0).label('reject').inv(V,meth(JR,'cancel','V'),10).c(0,1).retv(0)
# Declare class definitions and methods.
classes=[(A,Act,[LI],[web,voice],[(meth(A,'<init>','V'),0x10001,ac)],[(meth(A,'onCreate','V',B),4,c),(meth(A,'onInit','V','I'),1,init),(meth(A,'onPause','V'),4,pause),(meth(A,'onResume','V'),4,resume),(meth(A,'onDestroy','V'),4,destroy)]),(C,WC,[],[owner],[(meth(C,'<init>','V',A),0x10001,cc)],[(meth(C,'onPermissionRequest','V',PR),1,perm),(meth(C,'onJsPrompt','Z',WV,Str,Str,Str,JPR),1,prompt)])]
# pool order and offsets
ss=sorted(strings,key=lambda x:x.encode('utf-16-be','surrogatepass'));SI={s:i for i,s in enumerate(ss)};tt=sorted(types,key=SI.get);TI={t:i for i,t in enumerate(tt)};pp=sorted(protos,key=lambda p:(TI[p[0]],tuple(TI[t] for t in p[1])));PI={p:i for i,p in enumerate(pp)};ff=sorted(fields,key=lambda f:(TI[f[0]],SI[f[1]],TI[f[2]]));FI={f:i for i,f in enumerate(ff)};mm=sorted(methods,key=lambda m:(TI[m[0]],SI[m[1]],PI[m[2]]));MI={m:i for i,m in enumerate(mm)};classes.sort(key=lambda v:TI[v[0]])
size=112; offsets=[]
for items,width in [(ss,4),(tt,4),(pp,12),(ff,8),(mm,8),(classes,32)]:offsets.append(size);size+=len(items)*width
buf=bytearray(size);dataoff=size; maps=[]
def align():buf.extend(b'\0'*(-len(buf)%4))
def add(x):i=len(buf);buf.extend(x);return i
def section(code,offs):
 if offs:maps.append((code,len(offs),offs[0]))
s_off=[add(mutf(s)) for s in ss];section(0x2002,s_off)
# type lists 4-byte aligned
lists={};tl=[]
for seq in [p[1] for p in pp]+[tuple(x[2]) for x in classes]:
 if seq and seq not in lists:align();lists[seq]=add(p32(len(seq))+p16(*(TI[t] for t in seq)));tl.append(lists[seq])
section(0x1001,tl)
co={};coffs=[]
for _,_,_,_,direct,virtual in classes:
 for m,flags,code in direct+virtual:align();co[m]=add(code.enc());coffs.append(co[m])
section(0x2001,coffs)
cd=[]
for _,_,_,fs,dm,vm in classes:
 b=bytearray(uleb(0)+uleb(len(fs))+uleb(len(dm))+uleb(len(vm)));prev=0
 for f in sorted(fs,key=FI.get):i=FI[f];b+=uleb(i-prev)+uleb(0x1);prev=i
 for group in [dm,vm]:
  prev=0
  for m,flags,_ in sorted(group,key=lambda e:MI[e[0]]):i=MI[m];b+=uleb(i-prev)+uleb(flags)+uleb(co[m]);prev=i
 cd.append(add(b))
section(0x2000,cd)
for i,x in enumerate(s_off):S.pack_into('<I',buf,offsets[0]+4*i,x)
for i,t in enumerate(tt):S.pack_into('<I',buf,offsets[1]+4*i,SI[t])
for i,(r,args) in enumerate(pp):short=''.join(t[0] if len(t)==1 else 'L' for t in (r,*args));S.pack_into('<III',buf,offsets[2]+12*i,SI[short],TI[r],lists.get(args,0))
for i,(c,n,t) in enumerate(ff):S.pack_into('<HHI',buf,offsets[3]+8*i,TI[c],TI[t],SI[n])
for i,(c,n,p) in enumerate(mm):S.pack_into('<HHI',buf,offsets[4]+8*i,TI[c],PI[p],SI[n])
for i,(c,s,interfaces,*_) in enumerate(classes):S.pack_into('<8I',buf,offsets[5]+32*i,TI[c],1,TI[s],lists.get(tuple(interfaces),0),0xffffffff,0,cd[i],0)
align();mapoff=len(buf);maps += [(0,1,0),(0x1000,1,mapoff)]+[(i+1,len(x),o) for i,(x,o) in enumerate(zip([ss,tt,pp,ff,mm,classes],offsets)) if x];maps.sort(key=lambda x:x[2]);add(p32(len(maps))+b''.join(p16(t,0)+p32(n,o) for t,n,o in maps))
buf[:8]=b'dex\n035\0';buf[32:112]=p32(len(buf),112,0x12345678,0,0,mapoff,*sum(([len(x),o] for x,o in zip([ss,tt,pp,ff,mm,classes],offsets)),[]),len(buf)-dataoff,dataoff);buf[12:32]=H.sha1(buf[32:]).digest();buf[8:12]=p32(zlib.adler32(buf[12:])&0xffffffff);(O/'classes.dex').write_bytes(buf)
# Android binary XML. Resource IDs map to the leading string pool entries.
android='http://schemas.android.com/apk/res/android';names={'label':0x01010001,'name':0x01010003,'exported':0x01010010,'minSdkVersion':0x0101020c,'targetSdkVersion':0x01010270,'versionCode':0x0101021b,'versionName':0x0101021c,'allowBackup':0x01010280,'hardwareAccelerated':0x010102d3};slist=list(sorted(names,key=names.get));
def idx(s):
 if s not in slist:slist.append(s)
 return slist.index(s)
def chunk(t,h,payload,extra=b''):return p16(t,h)+p32(h+len(payload))+extra+payload
# node chunks: 16-byte header followed by extension
NO=0xffffffff
def node(t,ext):return p16(t,16)+p32(16+len(ext),1,NO)+ext
def ns(start):return node(0x100 if start else 0x101,p32(idx('android'),idx(android)))
def attr(n,val,ns=True):
 if isinstance(val,bool):typ=0x12;data=0xffffffff if val else 0;raw=NO
 elif isinstance(val,int):typ=0x10;data=val;raw=NO
 else:typ=3;data=idx(val);raw=data
 return p32(idx(android) if ns else NO,idx(n),raw)+p16(8)+bytes([0,typ])+p32(data)
def start(n,attrs=()):
 attrs=sorted(attrs,key=lambda a: names.get(a[0],0));return node(0x102,p32(NO,idx(n))+p16(20,20,len(attrs),0,0,0)+b''.join(attr(*a) for a in attrs))
def end(n):return node(0x103,p32(NO,idx(n)))
xml=ns(True)+start('manifest',[('package','com.kiai.coach',False),('versionCode',10),('versionName','0.12.0-test')])+start('uses-sdk',[('minSdkVersion',26),('targetSdkVersion',28)])+end('uses-sdk')
for p in ['android.permission.INTERNET','android.permission.CAMERA']:xml+=start('uses-permission',[('name',p)])+end('uses-permission')
xml+=start('application',[('label','KIAI Coach'),('allowBackup',False),('hardwareAccelerated',True)])+start('activity',[('name','com.kiai.coach.MainActivity'),('exported',True)])+start('intent-filter')+start('action',[('name','android.intent.action.MAIN')])+end('action')+start('category',[('name','android.intent.category.LAUNCHER')])+end('category')+end('intent-filter')+end('activity')+end('application')+end('manifest')+ns(False)
raw=bytearray();off=[]
for s in slist:
 b=s.encode('utf-16-le');off.append(len(raw));raw+=p16(len(b)//2)+b+b'\0\0'
raw+=b'\0'*(-len(raw)%4);pool=p16(1,28)+p32(28+4*len(off)+len(raw),len(off),0,0,28+4*len(off),0)+p32(*off)+raw
rm=p16(0x180,8)+p32(8+4*len(names))+p32(*(names[n] for n in slist[:len(names)]));ax=p16(3,8)+p32(8+len(pool)+len(rm)+len(xml))+pool+rm+xml;(O/'AndroidManifest.xml').write_bytes(ax)
# unsigned APK then APK Signature Scheme v2, no Android SDK needed.
unsigned=O/'unsigned.apk'
with zipfile.ZipFile(unsigned,'w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('AndroidManifest.xml',ax);z.writestr('classes.dex',buf)
keypath=pathlib.Path('/root/.kiai_coach_signing.pem'); certpath=pathlib.Path('/root/.kiai_coach_cert.der'); key=rsa.generate_private_key(public_exponent=65537,key_size=2048) if not keypath.exists() else serialization.load_pem_private_key(keypath.read_bytes(),password=None);name=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'KIAI Android Test')]);now=datetime.now(timezone.utc);cert=x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(x509.random_serial_number()).not_valid_before(now-timedelta(days=1)).not_valid_after(now+timedelta(days=3650)).sign(key,hashes.SHA256());
if not keypath.exists():
 fd=os.open(keypath,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600);os.write(fd,key.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption()));os.close(fd);certpath.write_bytes(cert.public_bytes(serialization.Encoding.DER));certpath.chmod(0o600)
else:cert=x509.load_der_x509_certificate(certpath.read_bytes())
der=cert.public_bytes(serialization.Encoding.DER);pub=key.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
# v2 content digest, chunked per section; EOCD offset for digest is original central directory offset.
raw=unsigned.read_bytes();e=raw.rfind(b'PK\x05\x06');cdpos=S.unpack_from('<I',raw,e+16)[0];parts=[raw[:cdpos],raw[cdpos:e],raw[e:]];dig=[]
for part in parts:
 for j in range(0,len(part),1048576):p=part[j:j+1048576];dig.append(H.sha256(b'\xa5'+p32(len(p))+p).digest())
digest=H.sha256(b'\x5a'+p32(len(dig))+b''.join(dig)).digest();lp=lambda b:p32(len(b))+b;alg=0x0103 # RSA PKCS1 SHA256
signed=lp(lp(p32(alg)+lp(digest)))+lp(lp(der))+lp(b'');sig=key.sign(signed,padding.PKCS1v15(),hashes.SHA256());signer=lp(signed)+lp(lp(p32(alg)+lp(sig)))+lp(pub);v2=lp(lp(signer));pair=S.pack('<Q',4+len(v2))+p32(0x7109871a)+v2;sz=len(pair)+24;block=S.pack('<Q',sz)+pair+S.pack('<Q',sz)+b'APK Sig Block 42';endzip=bytearray(raw[e:]);S.pack_into('<I',endzip,16,cdpos+len(block));apk=raw[:cdpos]+block+raw[cdpos:e]+endzip
out=P/'KIAI_Coach_v0.12.apk';out.write_bytes(apk);print('APK',out,len(apk),H.sha256(apk).hexdigest())
