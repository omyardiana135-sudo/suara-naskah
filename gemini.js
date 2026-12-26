// Mesin Gemini TTS. Dipanggil langsung dari browser dengan API key milik pengunjung sendiri.
// Jangan pernah menulis API key di file ini: repo dan situsnya publik.
const GEMINI='https://generativelanguage.googleapis.com/v1beta/interactions';
const kunciWajar=k=>/^[\w.\-]{20,200}$/.test(k);

function pesanGemini(status,badan){
  const e=(Array.isArray(badan)?badan[0]:badan)?.error||{},rinci=JSON.stringify(e.details||'')+(e.message||'');
  if(/API_KEY_INVALID|API key not valid|API key expired/i.test(rinci)||status===401)return'API key ditolak Google. Hapus key ini, lalu tempel ulang key yang benar dari AI Studio.';
  if(status===429){
    if(/PerDay|per day/i.test(rinci))return'Jatah gratis Gemini hari ini sudah habis. Coba lagi besok, atau pindah ke mesin Gratis.';
    const d=/"retryDelay":"(\d+)/.exec(rinci)||/retry in (\d+)/i.exec(rinci);
    return`Batas pemakaian Gemini tercapai. Coba lagi ${d?`dalam ${+d[1]+1} detik`:'beberapa menit lagi'}, atau pindah ke mesin Gratis.`;
  }
  if(status===403)return'API key ini tidak diizinkan memakai Gemini. Cek pembatasan key di AI Studio.'+(e.message?` (${e.message})`:'');
  if(/location|region/i.test(rinci)&&status===400)return'Gemini tidak tersedia di wilayahmu. Pakai mesin Gratis.';
  if(status>=500)return'Server Gemini sedang sibuk. Tunggu sebentar, lalu coba lagi.';
  return`Gemini menolak permintaan ini: ${e.message||'kode '+status}`;
}

// ucapan: [{teks,gaya,suara,orang}], paling banyak dua `orang` berbeda.
async function mintaGemini({kunci,model,ucapan,bahasa,sinyal}){
  const orang=[...new Map(ucapan.map(u=>[u.orang,u.suara]))],dua=orang.length>1;
  const badan=pakaiBahasa=>({model,store:false,
    input:[{type:'user_input',content:ucapan.map(u=>({type:'text',text:u.teks,annotations:[{type:'speech_metadata',...(dua&&{speaker:'Pembicara'+(u.orang+1)}),...(u.gaya&&{style:u.gaya})}]}))}],
    response_format:{type:'audio'},
    generation_config:{speech_config:dua?{speakers:orang.map(([o,voice])=>({speaker:'Pembicara'+(o+1),voice}))}:[{voice:orang[0][1],...(pakaiBahasa&&{language:bahasa})}]}});
  const kirim=async pakaiBahasa=>{
    let r;try{r=await fetch(GEMINI,{method:'POST',signal:sinyal,headers:{'content-type':'application/json','x-goog-api-key':kunci},body:JSON.stringify(badan(pakaiBahasa))})}
    catch(e){if(e.name==='AbortError')throw e;throw Error('Tidak bisa menghubungi Gemini. Cek koneksi internet, lalu coba lagi.')}
    return{r,d:await r.json().catch(()=>null)};
  };
  let{r,d}=await kirim(!!bahasa);
  if(r.status===400&&bahasa&&/language/i.test(JSON.stringify(d)))({r,d}=await kirim(false));// bahasa tetap dikenali otomatis dari teksnya
  if(!r.ok)throw Error(pesanGemini(r.status,d));
  const isi=(d?.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(c=>c.type==='audio'&&c.data).at(-1);
  if(!isi)throw Error('Gemini tidak mengirim audio untuk naskah ini. Ubah sedikit naskah atau arahan gayanya, lalu coba lagi.');
  return{...bacaAudio(Uint8Array.from(atob(isi.data),c=>c.charCodeAt(0)),isi),terpotong:d.status==='incomplete'};
}

// WAV 16-bit mono, atau PCM polos kalau tanpa kepala RIFF. Hasil: {p: Float32Array, sr}
function bacaAudio(b,isi={}){
  const v=new DataView(b.buffer),tag=o=>String.fromCharCode(...b.subarray(o,o+4));let sr=+isi.sample_rate||+(/rate=(\d+)/.exec(isi.mime_type||'')||[])[1]||24000,o=0,n=b.length;
  if(tag(0)==='RIFF')for(o=12;o+8<=b.length;){
    const t=tag(o),u=v.getUint32(o+4,true);
    if(t==='fmt ')sr=v.getUint32(o+12,true);
    if(t==='data'){o+=8;n=Math.min(u,b.length-o);break}
    o+=8+u+(u&1);
  }
  const p=new Float32Array(Math.max(0,n>>1));for(let i=0;i<p.length;i++)p[i]=v.getInt16(o+i*2,true)/32768;
  if(!p.length)throw Error('Audio dari Gemini kosong. Coba lagi.');
  return{p,sr};
}
