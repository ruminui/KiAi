'use strict';
// Build-time only. Never runs on end-user machines.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),cp=require('node:child_process');
const version='0.5.1675469404',name='@mediapipe/pose',root=path.resolve(__dirname,'..'),dest=path.join(root,'app','pose');
const list=['pose.js','pose_solution_packed_assets_loader.js','pose_solution_packed_assets.data','pose_solution_simd_wasm_bin.data','pose_solution_simd_wasm_bin.js','pose_solution_simd_wasm_bin.wasm','pose_solution_wasm_bin.js','pose_solution_wasm_bin.wasm','pose_landmark_lite.tflite','pose_landmark_full.tflite','pose_landmark_heavy.tflite','pose_web.binarypb'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kiai-pose-'));
 const staging=path.join(root,'app','pose-staging');
 if(fs.existsSync(dest)||fs.existsSync(staging))throw Error('Existing pose directory: inspect before rebuilding; no overwrite.');
 try{
  cp.execSync('npm install --prefix "'+tmp+'" --registry=https://registry.npmjs.org --ignore-scripts --no-audit --no-fund --no-save --no-package-lock '+name+'@'+version,{stdio:'inherit',timeout:180000});
  const src=path.join(tmp,'node_modules','@mediapipe','pose'),meta=JSON.parse(fs.readFileSync(path.join(src,'package.json'),'utf8'));
  if(meta.name!==name||meta.version!==version||meta.license!=='Apache-2.0')throw Error('Unexpected package metadata');
  fs.mkdirSync(staging);
  const files={};
  for(const n of list){const b=fs.readFileSync(path.join(src,n));if(!b.length&&n!=='pose_solution_simd_wasm_bin.data')throw Error('Empty required asset '+n);fs.writeFileSync(path.join(staging,n),b);files[n]={bytes:b.length,sha256:hash(b)}}
  const response=await fetch('https://www.apache.org/licenses/LICENSE-2.0.txt',{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('License download failed '+response.status);
  const license=Buffer.from(await response.arrayBuffer());if(!license.toString().includes('Apache License')||!license.toString().includes('Version 2.0'))throw Error('Unexpected license');
  fs.writeFileSync(path.join(staging,'LICENSE.txt'),license);files['LICENSE.txt']={bytes:license.length,sha256:hash(license)};
  fs.writeFileSync(path.join(staging,'manifest.json'),JSON.stringify({name,version,license:meta.license,source:'https://registry.npmjs.org/@mediapipe/pose',files},null,2)+'\n');
  fs.renameSync(staging,dest);console.log('Provisioned '+Object.keys(files).length+' assets with SHA-256 manifest');
 }finally{fs.rmSync(tmp,{recursive:true,force:true});if(fs.existsSync(staging))fs.rmSync(staging,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
