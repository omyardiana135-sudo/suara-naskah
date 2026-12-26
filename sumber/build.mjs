// node build.mjs [--tes http://localhost:8123/]  -> dist/index.html
import fs from 'fs';
const D=import.meta.dirname+'/',rd=f=>fs.readFileSync(D+f,'utf8'),tes=process.argv[3];
const berkas=[['duration_predictor',3700147],['text_encoder',36416150],['vector_estimator',256534781],['vocoder',101424195]];
const konf={langkah:8,berkas,
 dasar:tes?tes+'model/':'https://huggingface.co/supertone-oss-archive/supertonic-3/resolve/aafc6e32416a594460b32413efc49d7fe4ce6d46/',
 ort:tes?tes+'ort/':'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/'};
const contoh={};if(fs.existsSync(D+'contoh'))for(const f of fs.readdirSync(D+'contoh').sort())contoh[f.slice(0,2)]=fs.readFileSync(D+'contoh/'+f).toString('base64');
const isi={WORKER:rd('worker.js'),ANGKA:rd('angka.js'),KONF:JSON.stringify(konf),CONTOH:JSON.stringify(contoh),MB:String(Math.round(berkas.reduce((a,b)=>a+b[1],0)/1e6/10)*10)};
let h=rd('page.html').replace(/__(WORKER|ANGKA|KONF|CONTOH|MB)__/g,(_,k)=>isi[k]);
fs.mkdirSync(D+'dist',{recursive:true});fs.writeFileSync(D+(tes?'dist/tes.html':'dist/index.html'),h);
