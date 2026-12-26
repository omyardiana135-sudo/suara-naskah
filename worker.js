// Mesin suara: Supertonic 3 (ONNX) jalan di perangkat pengguna. Diadaptasi dari contoh web Supertonic (lisensi MIT, Supertone Inc.).
let ort,mesin,cfg,indeks,batal=0;const gaya={};let DASAR,ORTURL;
const kirim=(m,t)=>postMessage(m,t||[]);
const jeda=()=>new Promise(r=>setTimeout(r));
const db=()=>new Promise((ok,no)=>{const q=indexedDB.open('suara-naskah',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const dbop=async(mode,fn)=>{const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('f',mode),r=fn(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}};
async function ambil(nama,maju,ukuran){
  const kunci=DASAR+nama;
  try{const b=await dbop('readonly',s=>s.get(kunci));if(b&&(!ukuran||b.byteLength===ukuran)){maju?.(b.byteLength);return b}}catch{}
  const r=await fetch(DASAR+nama);
  if(!r.ok)throw Error('Unduhan gagal ('+r.status+')');
  const rd=r.body.getReader(),bag=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;bag.push(value);n+=value.length;maju?.(n)}
  if(ukuran&&n!==ukuran)throw Error('Unduhan terputus');
  const u=new Uint8Array(n);let o=0;for(const b of bag){u.set(b,o);o+=b.length}
  try{await dbop('readwrite',s=>s.put(u.buffer,kunci))}catch{}
  return u.buffer;
}
async function muat(berkas){
  if(mesin)return;
  ort??=await import(ORTURL+'ort.wasm.bundle.min.mjs');
  ort.env.wasm.wasmPaths=ORTURL;
  ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
  const total=berkas.reduce((a,b)=>a+b[1],0),m=[];let sudah=0;
  for(const[nama,uk]of berkas){
    let b=await ambil('onnx/'+nama+'.onnx',n=>kirim({t:'unduh',n:sudah+n,total}),uk);
    sudah+=uk;
    m.push(await ort.InferenceSession.create(new Uint8Array(b),{executionProviders:['wasm'],graphOptimizationLevel:'all'}));b=null;
  }
  const js=async n=>JSON.parse(new TextDecoder().decode(await ambil('onnx/'+n)));
  cfg=await js('tts.json');indeks=await js('unicode_indexer.json');mesin=m;
}
async function muatGaya(ids){
  // satu suara asli, atau campuran rata dari beberapa suara asli
  const k=ids.join('+');if(gaya[k])return gaya[k];
  const js=await Promise.all(ids.map(async v=>JSON.parse(new TextDecoder().decode(await ambil('voice_styles/'+v+'.json')))));
  const T=n=>{const d=js.map(j=>j[n].data.flat(Infinity)),o=new Float32Array(d[0].length);for(let i=0;i<o.length;i++)for(const x of d)o[i]+=x[i]/d.length;return new ort.Tensor('float32',o,js[0][n].dims)};
  return gaya[k]={ttl:T('style_ttl'),dp:T('style_dp')};
}
function bersih(t,bhs){
  t=t.normalize('NFKD').replace(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\uFE0F\u200D♥☆♡©\\*~^{}<>]/gu,'')
   .replace(/[–‑—]/g,'-').replace(/[“”„]/g,'"').replace(/[‘’´`]/g,"'").replace(/[_\[\]|/#→←•]/g,' ').replace(/…/g,'...')
   .replace(/\s+([,.!?;:])/g,'$1').replace(/\s+/g,' ').trim();
  if(!/[.!?;:,'")\]}]$/.test(t))t+='.';
  return `<${bhs}>${t}</${bhs}>`;
}
async function ucap(teks,bhs,g,langkah,cepat){
  const t=bersih(teks,bhs),L=t.length,F=(d,s)=>new ort.Tensor('float32',d,s);
  const ids=new ort.Tensor('int64',BigInt64Array.from(t,(_,i)=>BigInt(indeks[t.charCodeAt(i)]??-1)),[1,L]);
  const tm=F(new Float32Array(L).fill(1),[1,1,L]);
  const[dp,te,ve,vo]=mesin;
  const dur=(await dp.run({text_ids:ids,style_dp:g.dp,text_mask:tm})).duration.data[0]/cepat;
  const emb=(await te.run({text_ids:ids,style_ttl:g.ttl,text_mask:tm})).text_emb;
  const sr=cfg.ae.sample_rate,D=cfg.ttl.latent_dim*cfg.ttl.chunk_compress_factor;
  const n=Math.ceil(Math.floor(dur*sr)/(cfg.ae.base_chunk_size*cfg.ttl.chunk_compress_factor));
  let x=F(Float32Array.from({length:D*n},()=>Math.sqrt(-2*Math.log(Math.max(1e-4,Math.random())))*Math.cos(2*Math.PI*Math.random())),[1,D,n]);
  const lm=F(new Float32Array(n).fill(1),[1,1,n]);
  for(let s=0;s<langkah;s++)x=(await ve.run({noisy_latent:x,text_emb:emb,style_ttl:g.ttl,latent_mask:lm,text_mask:tm,current_step:F(new Float32Array([s]),[1]),total_step:F(new Float32Array([langkah]),[1])})).denoised_latent;
  const w=(await vo.run({latent:x})).wav_tts.data;
  // buang hening di awal & akhir supaya jeda antarkalimat diatur halaman, bukan mesin
  let a=0,z=Math.min(w.length,Math.floor(dur*sr));const B=441,keras=i=>{let m=0;for(let k=i;k<i+B&&k<w.length;k++)m=Math.max(m,Math.abs(w[k]));return m>.012};
  while(a+B<z&&!keras(a))a+=B;while(z-B>a&&!keras(z-B))z-=B;
  a=Math.max(0,a-4*B);z=Math.min(w.length,z+10*B);
  const h=w.slice(a,z),f=Math.min(B,h.length>>1);for(let i=0;i<f;i++){h[i]*=i/f;h[h.length-1-i]*=i/f}
  return h;
}
onmessage=async({data:d})=>{
  if(d.t==='batal'){batal=d.id;return}
  if(d.t!=='buat')return;
  try{
    DASAR=d.dasar;ORTURL=d.ort;
    await muat(d.berkas);
    kirim({t:'siap',id:d.id});
    for(let i=0;i<d.bagian.length;i++){
      await jeda();
      if(batal>=d.id)return kirim({t:'dibatalkan',id:d.id});
      const b=d.bagian[i],w=await ucap(b.teks,d.bahasa,await muatGaya(b.suara),d.langkah,b.cepat);
      kirim({t:'potong',id:d.id,i,w,sr:cfg.ae.sample_rate},[w.buffer]);
    }
    kirim({t:'selesai',id:d.id});
  }catch(e){kirim({t:'gagal',id:d.id,pesan:String(e?.message||e)})}
};
