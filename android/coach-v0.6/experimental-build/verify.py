import hashlib as H,struct as S,zipfile,zlib,pathlib,subprocess,re
from cryptography import x509
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import padding
p=pathlib.Path('/mnt/data/KIAI_Coach_v0.10.apk');b=p.read_bytes();u=lambda d,o=0:S.unpack_from('<I',d,o)[0];q=lambda d,o=0:S.unpack_from('<Q',d,o)[0];e=b.rfind(b'PK\x05\x06');c=u(b,e+16);assert b[c-16:c]==b'APK Sig Block 42';s=c-q(b,c-24)-8;assert q(b,s)==q(b,c-24);assert u(b,s+16)==0x7109871a

def lp(b,o=0):n=u(b,o);assert o+4+n<=len(b);return b[o+4:o+4+n],o+4+n
v=b[s+20:s+8+8+q(b,s+8)];signers,n=lp(v);assert n==len(v);signer,n=lp(signers);assert n==len(signers);signed,n=lp(signer);signatures,n=lp(signer,n);pub,n=lp(signer,n);assert n==len(signer);digests,n=lp(signed);certs,n=lp(signed,n);attrs,n=lp(signed,n);assert n==len(signed);d,n=lp(digests);assert u(d)==0x103;digest,_=lp(d,4);sigrec,_=lp(signatures);assert u(sigrec)==0x103;sig,_=lp(sigrec,4);certder,_=lp(certs);cert=x509.load_der_x509_certificate(certder);assert cert.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)==pub;cert.public_key().verify(sig,signed,padding.PKCS1v15(),hashes.SHA256())
eocd=bytearray(b[e:]);S.pack_into('<I',eocd,16,s);ds=[]
for part in [b[:s],b[c:e],eocd]:
 for i in range(0,len(part),1048576):x=part[i:i+1048576];ds.append(H.sha256(b'\xa5'+S.pack('<I',len(x))+x).digest())
assert digest==H.sha256(b'\x5a'+S.pack('<I',len(ds))+b''.join(ds)).digest();print('PASS APK v2 RSA signature and content digest')
with zipfile.ZipFile(p) as z:
 assert z.testzip() is None;assert set(z.namelist())=={'AndroidManifest.xml','classes.dex'};d=z.read('classes.dex');ax=z.read('AndroidManifest.xml')
print('PASS ZIP CRC and contents')
assert d[:8]==b'dex\n035\0';assert u(d,32)==len(d);assert d[12:32]==H.sha1(d[32:]).digest();assert u(d,8)==zlib.adler32(d[12:])&0xffffffff;print('PASS DEX header/hash/checksum')
# independently parse DEX string pool and embedded app script
n,off=u(d,56),u(d,60);ss=[]
for i in range(n):
 pos=u(d,off+4*i);v=0;k=0
 while True:
  a=d[pos];pos+=1;v|=(a&127)<<k;k+=7
  if not a&128:break
 end=d.index(0,pos);x=d[pos:end].replace(b'\xc0\x80',b'\0').decode('utf-8','surrogatepass');x=x.encode('utf-16-le','surrogatepass').decode('utf-16-le');ss.append(x)
assert ss==sorted(ss,key=lambda x:x.encode('utf-16-be'));html=next(x for x in ss if x.startswith('<!doctype html>'));assert 'KIAI' in html and 'PoseLandmarker' in html and 'kiai:speak' in html and 'Guardia básica' in html and 'Empezar entrenamiento' in html;js=re.search(r'<script type="module">\n(.*)\n</script>',html,re.S).group(1);tmp=p.parent/'kiai_coach_v10_build/embedded.mjs';tmp.write_text(js);subprocess.run(['node','--check',str(tmp)],check=True);print('PASS embedded app and JavaScript syntax')
assert u(ax,4)==len(ax);assert S.unpack_from('<H',ax)[0]==3;pos=8;stack=[];starts=0
while pos<len(ax):
 t,h,l=S.unpack_from('<HHI',ax,pos);assert l>=h and pos+l<=len(ax)
 if t==0x102:stack.append(u(ax,pos+20));starts+=1
 if t==0x103:assert stack.pop()==u(ax,pos+20)
 pos+=l
assert not stack and pos==len(ax) and starts>=8;print('PASS binary Android manifest structure')
print('SHA256',H.sha256(b).hexdigest())
