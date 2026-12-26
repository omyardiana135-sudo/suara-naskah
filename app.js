{
const KONF={dasar:'https://huggingface.co/supertone-oss-archive/supertonic-3/resolve/aafc6e32416a594460b32413efc49d7fe4ce6d46/',ort:'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',berkas:[['duration_predictor',3700147],['text_encoder',36416150],['vector_estimator',256534781],['vocoder',101424195]],...window.KONF_TES};
const MAKS=8000,$=i=>document.getElementById(i),$$=(s,a=document)=>[...a.querySelectorAll(s)];
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a in e&&a!=='list'?e[a]=v:e.setAttribute(a,v);e.append(...k);return e};
const ikon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={main:ikon('M7 4v16l13-8z'),jeda:ikon('M8 5v14M16 5v14'),suara:ikon('M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14'),bisu:ikon('M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6'),naik:ikon('M12 19V5M5 12l7-7 7 7'),turun:ikon('M12 5v14M19 12l-7 7-7-7'),hapus:ikon('M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5'),ulang:ikon('M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5'),unduh:ikon('M12 3v12M7 10l5 5 5-5M4 20h16'),serong:ikon('M7 17 17 7M8 7h9v9')};
const ib=(isi,label,fn,p={})=>{const b=el('button',{type:'button',className:'ib',onclick:fn,...p});b.setAttribute('aria-label',label);b.title=label;b.innerHTML=isi;return b};
const pakaiGemini=()=>S.mesin==='gemini',daftarSuara=()=>pakaiGemini()?SUARA_GEMINI:SUARA;
const suara=n=>daftarSuara().find(s=>s.nama===n)||daftarSuara()[0],gaya=n=>GAYA.find(g=>g.nama===n)||GAYA[0];
const baca=(k,d)=>{try{return JSON.parse(localStorage.getItem('sn2-'+k))??d}catch{return d}},tulis=(k,v)=>{try{localStorage.setItem('sn2-'+k,JSON.stringify(v))}catch{}};

// ---------- keadaan ----------
// `suaraLain` dan `lain` menyimpan pilihan suara untuk mesin yang sedang tidak dipakai.
const dariContoh=(c,m)=>{const g=m==='gemini';return c.baris?{mode:'dialog',judul:c.judul,orang:c.orang.map(([nama,a,gaya,b])=>({nama,suara:g?b:a,lain:g?a:b,gaya})),baris:c.baris.map(([o,gaya,teks])=>({o,gaya,teks}))}:{mode:'satu',judul:c.judul,teks:c.teks,suara:g?c.gemini:c.suara,suaraLain:g?c.suara:c.gemini,gaya:c.gaya}};
const awal={...dariContoh(CONTOH[4]),...dariContoh(CONTOH[0]),mesin:'gratis',mutu:8,bahasa:'id',kurung:true,tempo:1.05,jeda:1,arahan:''};
let S={...awal,...baca('naskah',{})},riwayat=baca('riwayat',[]),saring='Semua',jenis='semua';
const audio=new Map();// id riwayat -> {url,puncak,total}, hanya selama halaman terbuka
let simpanT;const ubah=()=>{hitung();clearTimeout(simpanT);simpanT=setTimeout(()=>tulis('naskah',S),250)};
addEventListener('pagehide',()=>tulis('naskah',S));

// ---------- navigasi ----------
function ke(h){for(const n of['studio','contoh','riwayat'])$('h-'+n).hidden=n!==h;$$('nav button').forEach(b=>{b.classList.toggle('on',b.dataset.ke===h);b.toggleAttribute('aria-current',b.dataset.ke===h)});if(h==='riwayat')gambarRiwayat();if(h==='contoh')gambarContoh();if(h==='studio')gambar();if(location.hash.slice(1)!==h)history.replaceState(null,'','#'+h);scrollTo(0,0)}
$$('[data-ke]').forEach(b=>b.onclick=()=>ke(b.dataset.ke));
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(/^(studio|contoh|riwayat)$/.test(h))ke(h)});

// ---------- naskah ----------
const tanpaKurung=t=>S.kurung?t.replace(/\([^()]*\)/g,' '):t;
const semuaTeks=()=>S.mode==='satu'?S.teks:S.baris.map(b=>b.teks).join(' ');
let sibuk=false;
function hitung(){
  const t=semuaTeks(),n=t.length,k=(tanpaKurung(t).replace(/<\w+>|\|\w+\|/g,' ').match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu)||[]).length,d=Math.round(tanpaKurung(t).length/14.5);
  $('hitung').textContent=`${k} kata · ${n.toLocaleString('id')} / ${MAKS.toLocaleString('id')} karakter · Estimasi ~${d<90?d+' dtk':Math.round(d/60)+' mnt'}`;
  $('hitung').style.color=n>MAKS?'var(--mr2)':'';
  $('buat').disabled=$('rekam').disabled=sibuk||!k||n>MAKS;
  $$('#cepat button').forEach(b=>b.classList.toggle('on',b.textContent===S.judul));
}
const opsiGaya=(sel,nilai,awal)=>{sel.replaceChildren(...(awal?[el('option',{value:'',textContent:awal})]:[]),...GAYA.slice(awal?1:0).map(g=>el('option',{value:g.nama,textContent:g.nama})),...(awal?[]:[el('option',{value:'sendiri',textContent:pakaiGemini()?'Tulis sendiri…':'Atur sendiri…'})]));sel.value=nilai};
function sisip(ta,tag){const a=ta.selectionStart,s=ta.value,pre=a&&!/\s$/.test(s.slice(0,a))?' ':'',post=/^\s/.test(s.slice(ta.selectionEnd))?'':' ';ta.setRangeText(pre+tag+post,a,ta.selectionEnd,'end');ta.focus();ta.dispatchEvent(new Event('input'))}
function gambarBaris(){
  $('baris').replaceChildren(...S.baris.map((b,i)=>{
    const o=el('select'),g=el('select'),t=el('textarea',{value:b.teks,placeholder:'Tulis dialog…'});
    o.setAttribute('aria-label','Pembicara baris '+(i+1));g.setAttribute('aria-label','Gaya baris '+(i+1));t.setAttribute('aria-label','Dialog baris '+(i+1));
    o.append(...S.orang.map((p,k)=>el('option',{value:k,textContent:`${p.nama||'Pembicara '+(k+1)} (${p.suara})`})));o.value=b.o;o.onchange=()=>{b.o=+o.value;ubah()};
    opsiGaya(g,b.gaya,'Ikuti gaya default');g.onchange=()=>{b.gaya=g.value;ubah()};
    t.oninput=()=>{b.teks=t.value;ubah()};
    const geser=d=>()=>{S.baris.splice(i+d,0,...S.baris.splice(i,1));gambarBaris();ubah()};
    return el('div',{className:'brs'},el('div',{},el('span',{className:'no mono',textContent:String(i+1).padStart(2,'0')}),o,g,el('span',{className:'aksi'},ib(I.naik,'Naikkan baris',geser(-1),{disabled:!i}),ib(I.turun,'Turunkan baris',geser(1),{disabled:i===S.baris.length-1}),ib(I.hapus,'Hapus baris',()=>{S.baris.splice(i,1);gambarBaris();ubah()},{disabled:S.baris.length<2}))),t,
      el('div',{className:'tg'},...['|mhm|','|yeah|','<breath>','<laugh>','<gasp>'].map(x=>el('button',{type:'button',textContent:x,onclick:()=>sisip(t,x)}))));
  }));
}
function gambarOrang(){
  $('orang').replaceChildren(...S.orang.map((p,i)=>{
    const n=el('input',{value:p.nama,autocomplete:'off',maxLength:30}),s=el('select'),g=el('select');
    s.append(...daftarSuara().map(v=>el('option',{value:v.nama,textContent:v.nama+' — '+v.sifat})));s.value=p.suara=suara(p.suara).nama;opsiGaya(g,p.gaya);g.lastChild.remove();
    n.oninput=()=>{p.nama=n.value;gambarBaris();ubah()};s.onchange=()=>{p.suara=s.value;gambarBaris();ubah();if(!pakaiGemini())dengar(p.suara)};g.onchange=()=>{p.gaya=g.value;ubah()};
    return el('div',{className:'org'},el('h4',{textContent:'Pembicara '+(i+1)}),el('div',{className:'dua'},el('label',{},'Nama',n),el('label',{},'Suara',s)),el('label',{},'Pembawaan default',g));
  }));
}
function gambarDaftar(){
  S.suara=suara(S.suara).nama;
  const c=t=>daftarSuara().filter(s=>t==='Semua'||s.jk===t);
  $('saring').replaceChildren(...['Semua','Perempuan','Laki-laki'].map(t=>el('button',{type:'button',className:t===saring?'on':'',textContent:`${t} (${c(t).length})`,onclick:()=>{saring=t;gambarDaftar()}})));
  $('daftar').replaceChildren(...c(saring).map(s=>{
    const r=el('input',{type:'radio',name:'suara',value:s.nama,checked:s.nama===S.suara});
    r.onchange=()=>{S.suara=s.nama;$$('.sr').forEach(x=>x.classList.toggle('on',x.contains(r)));$('terpilih').textContent=s.nama;ubah()};
    const d=ib(I.main,'Dengar contoh suara '+s.nama,()=>dengar(s.nama,true));d.dataset.suara=s.nama;
    return el('div',{className:'sr'+(s.nama===S.suara?' on':'')},el('label',{},r,el('span',{},el('b',{textContent:s.nama}),el('i',{textContent:s.jk}),el('small',{textContent:s.sifat+' — '+s.guna}))),d);
  }));$('terpilih').textContent=S.suara;
}
function gambarNaskah(){
  const d=S.mode==='dialog';
  $$('[data-mode]').forEach(b=>{const on=b.dataset.mode===S.mode;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  $('satu').hidden=d;$('dialog').hidden=!d;$('a-satu').hidden=$('pilihsuara').hidden=d;$('a-dialog').hidden=!d;
  $('judul').value=S.judul;$('teks').value=S.teks;$('kurung').checked=S.kurung;opsiGaya($('gaya'),S.gaya);$('arahan').value=S.arahan;gambarSendiri();
  $('tempo').value=S.tempo;$('jeda').value=S.jeda;gambarMesin();geserTeks();gambarMutu();gambarOrang();gambarBaris();gambarDaftar();ubah();
  const x=$('daftar').querySelector('.on');if(x)$('daftar').scrollTop=x.offsetTop-$('daftar').offsetTop-88;
}
const geserTeks=()=>{const f=n=>(+n).toLocaleString('id',{maximumFractionDigits:2})+'×';$('tv').textContent=f(S.tempo);$('jv').textContent=f(S.jeda)};
const gambarSendiri=()=>{const s=S.gaya==='sendiri',g=pakaiGemini();$('sendiri').hidden=!s||g;$('tulisgaya').hidden=!s||!g};
function gambarMutu(){$$('#mutu button').forEach(b=>{b.classList.toggle('on',+b.dataset.m===S.mutu);b.setAttribute('aria-pressed',+b.dataset.m===S.mutu)});
  const g=pakaiGemini();$('mutu').lastElementChild.textContent=g?'Ekspresif':'Lebih Halus';$('mutu').hidden=g&&S.mode==='dialog';
  $('mutuket').textContent=g&&S.mode==='dialog'?'Dialog selalu direkam dengan model Ekspresif, supaya selingan dan tawanya menyatu.':S.mutu===8?'Ideal untuk artikel, berita, narasi edukasi, dan voiceover harian.':g?'Emosi, tawa, dan intonasinya paling hidup. Cocok untuk cerita, iklan, dan trailer.':'Suara diproses lebih teliti. Waktu pembuatannya sekitar dua kali lebih lama.'}

// ---------- mesin suara ----------
const kunci=()=>baca('kunci',''),SENDIRI={gratis:['Bima','Bagas','Ratna'],gemini:['Charon','Puck','Kore']};
function gambarMesin(){
  const g=pakaiGemini(),k=!!kunci();
  $$('#mesin button').forEach(b=>{b.classList.toggle('on',b.dataset.mesin===S.mesin);b.setAttribute('aria-pressed',b.dataset.mesin===S.mesin)});
  $('mesinket').textContent=g?'Suara yang sama dengan Google AI Studio. Butuh API key gratis milikmu sendiri, dan jatah hariannya terbatas.':'Tanpa akun dan tanpa batas. Suara dibuat di perangkatmu.';
  $('kuncian').hidden=!g;$('isikunci').hidden=k;$('adakunci').hidden=!k;$('pertama').hidden=g||!!baca('siap',0);
  $('bahasa').replaceChildren(...(g?BAHASA_GEMINI:BAHASA).map(([value,textContent])=>el('option',{value,textContent})));$('bahasa').value=S.bahasa;
}
function pindahMesin(m){
  if(m===S.mesin)return;S.mesin=m;contoh.pause();$('salah').hidden=true;
  const [d,...o]=SENDIRI[m],sah=(n,x)=>daftarSuara().some(s=>s.nama===n)?n:x;
  [S.suara,S.suaraLain]=[sah(S.suaraLain,d),S.suara];S.orang.forEach((p,i)=>[p.suara,p.lain]=[sah(p.lain,o[i]),p.suara]);
  if(m==='gratis'&&S.bahasa==='gb')S.bahasa='en';
  gambarNaskah();
}
$$('#mesin button').forEach(b=>b.onclick=()=>pindahMesin(b.dataset.mesin));
$('isikunci').onsubmit=e=>{
  e.preventDefault();const k=$('kunci').value.trim(),ok=kunciWajar(k);$('salahkunci').hidden=ok;if(!ok)return $('kunci').focus();
  tulis('kunci',k);$('kunci').value='';$('salah').hidden=true;gambarMesin();
};
$('hapuskunci').onclick=()=>{try{localStorage.removeItem('sn2-kunci')}catch{}gambarMesin();$('kunci').focus()};
function mintaKunci(){if(kunci())return false;$('salah').hidden=false;$('salah').textContent='Tempel API key Gemini dulu, atau pilih mesin Gratis.';$('kunci').focus();return true}

$$('#mutu button').forEach(b=>b.onclick=()=>{S.mutu=+b.dataset.m;gambarMutu();ubah()});
$$('[data-mode]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.mode;gambarNaskah()});
$('bahasa').onchange=e=>{S.bahasa=e.target.value;ubah()};
$('judul').oninput=e=>{S.judul=e.target.value;ubah()};$('teks').oninput=e=>{S.teks=e.target.value;ubah()};$('kurung').onchange=e=>{S.kurung=e.target.checked;ubah()};
$('gaya').onchange=e=>{S.gaya=e.target.value;gambarSendiri();ubah()};$('arahan').oninput=e=>{S.arahan=e.target.value;ubah()};
for(const k of['tempo','jeda'])$(k).oninput=e=>{S[k]=+e.target.value;geserTeks();ubah()};
$('tag').append(...[['<breath>','Tarik napas'],['<laugh>','Tertawa kecil'],['<sigh>','Menghela napas'],['<gasp>','Terkejut']].map(([t,k])=>el('button',{type:'button',onclick:()=>sisip($('teks'),t)},el('code',{textContent:t}),' '+k)));
$('tambah').onclick=()=>{const a=S.baris.at(-1);S.baris.push({o:a?1-a.o:0,gaya:'',teks:''});gambarBaris();ubah();$('baris').lastChild.querySelector('textarea').focus()};
const muat=c=>{Object.assign(S,{mesin:'gratis'},structuredClone(c));ke('studio');gambarNaskah()};
const pakai=c=>muat({mesin:S.mesin,...dariContoh(c,S.mesin)});
$('cepat').append(...[0,1,2,4].map(i=>el('button',{type:'button',textContent:CONTOH[i].judul,onclick:()=>pakai(CONTOH[i])})));

// ---------- draf template ----------
$('bantu').onclick=()=>{const b=$('bantuan');b.hidden=!b.hidden;$('bantu').setAttribute('aria-expanded',!b.hidden);if(!b.hidden)$('topik').focus()};
$('bantuan').onsubmit=e=>{
  e.preventDefault();const asli=$('topik').value.trim().replace(/[.!?]+$/,'');if(!asli)return $('topik').focus();
  const j=DRAF.find(d=>d.cocok.test(asli));
  let t=asli.replace(/^(tolong\s+)?(buat(kan)?\s+)?(naskah\s+)?(iklan|promo(si)?|berita|buletin|laporan|kabar|dongeng|cerita|kisah|tutorial|tips|edukasi|panduan|trailer|dokumenter|podcast|obrolan|dialog)\s+((tentang|soal|mengenai)\s+)?/i,'')||asli;
  if(/^[A-Z][a-z]/.test(t)&&t===asli)t=t[0].toLowerCase()+t.slice(1);
  const p=j.buat(t);S.judul=asli[0].toUpperCase()+asli.slice(1,60);
  if(S.mode==='satu'){S.teks=p.join('\n\n');S.gaya=j.gaya}
  else S.baris=[{o:0,gaya:'',teks:`Eh, lagi pengin bahas ${t} nih.`},{o:1,gaya:'',teks:'Wah, |mhm| menarik. Memangnya kenapa?'},{o:0,gaya:'',teks:p[1].replace(/ <breath>/,'')},{o:1,gaya:'Ceria & Bersemangat',teks:'Oh, gitu ya! <laugh> Oke, jadi makin penasaran.'}];
  $('bantu').click();gambarNaskah();
};

// ---------- susun potongan suara ----------
function susun(teks,suaraN,cepat,jeda,ganti){
  const out=[],angka=S.bahasa!=='en'&&S.bahasa!=='na';
  teks=tanpaKurung(teks).replace(/\|(\w+)\|\s*,?/g,(_,k)=>({mhm:" hmm,",yeah:' yeah,'})[k.toLowerCase()]||' '+k+',').replace(/<laugh>/gi,' Hahaha! ').replace(/<gasp>/gi,' Hah! ');
  let pertama=true;
  for(const s of teks.split(/(<breath>|<sigh>)/i)){
    const e=/^<(breath|sigh)>$/i.exec(s);
    if(e){out.push({efek:e[1].toLowerCase(),jeda:.12*jeda});continue}
    for(const p of potong(s)){out.push({teks:angka?rapikan(p.teks):p.teks,suara:suara(suaraN).asal,cepat,jeda:out.length&&out.at(-1).efek?.08:(p.baris?.6:.25)*jeda,ganti:pertama&&ganti});pertama=false}
  }
  if(ganti&&out[0])out[0].jeda=.35*jeda;
  return out;
}
function semuaPotongan(){
  if(S.mode==='satu'){const g=S.gaya==='sendiri'?{cepat:S.tempo,jeda:S.jeda}:gaya(S.gaya);return susun(S.teks,S.suara,g.cepat,g.jeda)}
  return S.baris.flatMap((b,i)=>{const o=S.orang[b.o],g=gaya(b.gaya||o.gaya);return susun(b.teks,o.suara,g.cepat,g.jeda,i>0)});
}
// Napas dan helaan disintesis dari derau halus, karena mesin suara membaca tag-nya sebagai kata.
function napas(jenis,sr,keras){
  const h=jenis==='sigh',n=Math.round(sr*(h?.75:.42)),o=new Float32Array(n);let a=0,b=0,c=0;
  for(let i=0;i<n;i++){const x=i/n,f=h?1500-900*x:900+1500*x,k=1-Math.exp(-2*Math.PI*f/sr),l=1-Math.exp(-2*Math.PI*350/sr);a+=k*(Math.random()*2-1-a);b+=k*(a-b);c+=l*(b-c);o[i]=(b-c)*(h?Math.min(1,x*8)*(1-x)**1.4:Math.sin(Math.PI*x**1.5)**1.5)}
  let e=0;for(const v of o)e+=v*v;const g=keras*(h?.13:.09)/Math.sqrt(e/n||1);for(let i=0;i<n;i++)o[i]*=g;return o;
}

// ---------- buat rekaman ----------
let henti,w,no=0,unit=[],hasil=[],t0,catat;
function status(s){sibuk=s;$('maju').hidden=!s;$('buat').hidden=s;hitung()}
function gagal(p){status(false);$('salah').hidden=false;$('salah').textContent=/fetch|unduhan|import|network|load/i.test(p)?'Mesin suara gagal diunduh. Cek koneksi internet, lalu klik Buat Rekaman Suara lagi.':/memory|alloc|range/i.test(p)?'Memori perangkat tidak cukup. Tutup tab lain, atau coba di laptop atau PC.':'Rekaman gagal dibuat: '+p;w?.terminate();w=null}
function pekerja(){
  if(w)return w;w=new Worker('worker.js');w.onerror=e=>gagal(e.message||'mesin suara berhenti');
  w.onmessage=({data:d})=>{
    if(d.id&&d.id!==no)return;const ucap=unit.filter(u=>u.teks),tot=ucap.reduce((a,u)=>a+u.teks.length,0);
    if(d.t==='unduh'){$('bar').value=d.n/d.total;$('ket').textContent=d.n<d.total?`Menyiapkan mesin suara: ${Math.round(d.n/1e6)} dari ${Math.round(d.total/1e6)} MB`:'Menyalakan mesin suara…'}
    if(d.t==='siap'){t0=performance.now();$('pertama').hidden=true;tulis('siap',1);$('bar').value=0;$('ket').textContent=`Merekam: 0 dari ${ucap.length} bagian`}
    if(d.t==='potong'){ucap[d.i].w=d.w;hasil.sr=d.sr;const h=ucap.slice(0,d.i+1).reduce((a,u)=>a+u.teks.length,0)/tot,s=(performance.now()-t0)/1e3*(1/h-1);$('bar').value=h;$('ket').textContent=`Merekam: ${d.i+1} dari ${ucap.length} bagian${s>3?`, sisa sekitar ${s<90?Math.ceil(s)+' detik':Math.ceil(s/60)+' menit'}`:''}`}
    if(d.t==='selesai')jadi();if(d.t==='gagal')gagal(d.pesan);
  };return w;
}
// Seluruh naskah dikirim dalam satu permintaan supaya intonasinya menyambung dan hemat jatah.
async function buatGemini(){
  const g=n=>n==='sendiri'?S.arahan.trim():gaya(n).arahan,bersih=t=>tanpaKurung(t).trim(),dialog=S.mode==='dialog';
  const ucapan=(dialog?S.baris.map(b=>({teks:bersih(b.teks),gaya:g(b.gaya||S.orang[b.o].gaya),suara:S.orang[b.o].suara,orang:b.o})):[{teks:bersih(S.teks),gaya:g(S.gaya),suara:S.suara,orang:0}]).filter(u=>u.teks);
  $('salah').hidden=true;if(mintaKunci())return;
  if(!ucapan.length){$('salah').hidden=false;$('salah').textContent='Belum ada kalimat yang bisa dibaca. Teks dalam kurung sedang diabaikan.';return}
  aud.pause();contoh.pause();catat=structuredClone(S);const ini=henti=new AbortController(),mulai=performance.now(),detik=()=>{$('ket').textContent=`Merekam dengan Gemini… ${Math.round((performance.now()-mulai)/1e3)} detik`};
  $('bar').removeAttribute('value');detik();const jam=setInterval(detik,1e3);status(true);if(innerWidth<1001)$('maju').scrollIntoView({block:'center'});
  try{
    const h=await mintaGemini({kunci:kunci(),model:dialog||S.mutu===16?'gemini-3.8-flash-tts':'gemini-3.8-flash-lite-tts',ucapan,bahasa:BAHASA_GEMINI.find(b=>b[0]===S.bahasa)?.[2],sinyal:ini.signal});
    if(ini.signal.aborted)return;simpan(h.p,h.sr);
    if(h.terpotong){$('salah').hidden=false;$('salah').textContent='Rekaman ini terpotong karena naskahnya terlalu panjang. Bagi naskahnya jadi dua rekaman.'}
  }catch(e){if(!ini.signal.aborted){status(false);$('salah').hidden=false;$('salah').textContent=e.message}}
  finally{clearInterval(jam)}
}
function buat(){
  ke('studio');if(pakaiGemini())return buatGemini();unit=semuaPotongan();const b=unit.filter(u=>u.teks);
  $('salah').hidden=true;if(!b.length){$('salah').hidden=false;$('salah').textContent='Belum ada kalimat yang bisa dibaca. Teks dalam kurung sedang diabaikan.';return}
  aud.pause();contoh.pause();hasil={};catat=structuredClone(S);$('ket').textContent='Menyiapkan mesin suara…';$('bar').value=0;status(true);
  if(innerWidth<1001)$('maju').scrollIntoView({block:'center'});
  pekerja().postMessage({t:'buat',id:++no,bagian:b.map(({teks,suara,cepat})=>({teks,suara,cepat})),bahasa:{ms:'id',jv:'id'}[S.bahasa]||S.bahasa,langkah:S.mutu,dasar:KONF.dasar,ort:KONF.ort,berkas:KONF.berkas});
}
$('buat').onclick=$('rekam').onclick=buat;
$('stop').onclick=()=>{henti?.abort();w?.terminate();w=null;no++;status(false)};
function wav(p,sr){
  const b=new ArrayBuffer(44+p.length*2),v=new DataView(b),s=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  s(0,'RIFF');v.setUint32(4,36+p.length*2,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,p.length*2,true);
  const q=new Int16Array(b,44);for(let i=0;i<p.length;i++)q[i]=Math.max(-1,Math.min(1,p[i]))*32767;return new Blob([b],{type:'audio/wav'});
}
function jadi(){
  const sr=hasil.sr;
  for(const u of unit)if(u.w){let e=0;for(const v of u.w)e+=v*v;const g=Math.min(4,.1/Math.sqrt(e/u.w.length||1));for(let i=0;i<u.w.length;i++)u.w[i]*=g}// samakan volume antarsuara
  for(const u of unit)if(u.efek)u.w=napas(u.efek,sr,.1);
  const j=unit.map((u,i)=>i?Math.round(u.jeda*sr):0),p=new Float32Array(unit.reduce((a,u,i)=>a+u.w.length+j[i],0));let o=0;
  unit.forEach((u,i)=>{o+=j[i];p.set(u.w,o);o+=u.w.length;u.w=null});
  let mx=0;for(const x of p)mx=Math.max(mx,Math.abs(x));if(mx>0)for(let i=0,g=.89/mx;i<p.length;i++)p[i]*=g;
  simpan(p,sr);
}
function simpan(p,sr){
  const puncak=Array.from({length:400},(_,i)=>{let m=0;for(let k=Math.floor(i*p.length/400);k<(i+1)*p.length/400;k+=8)m=Math.max(m,Math.abs(p[k]||0));return m}),b=wav(p,sr),id=Date.now();
  audio.set(id,{url:URL.createObjectURL(b),puncak,total:p.length/sr});
  riwayat.unshift({id,durasi:p.length/sr,ukuran:b.size,naskah:catat});for(const r of riwayat.splice(50))lepas(r.id);tulis('riwayat',riwayat);
  status(false);pasang(riwayat[0]);aud.play().catch(()=>{});
}
const lepas=id=>{const a=audio.get(id);if(a){URL.revokeObjectURL(a.url);audio.delete(id)}};

// ---------- monitor ----------
const aud=new Audio(),contoh=new Audio();let kini=null,laju=1;
const jam=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
const namaFile=j=>(j.replace(/[^\p{L}\p{N} ]/gu,'').trim().split(/\s+/).slice(0,8).join('-').toLowerCase()||'rekaman')+'.wav';
const unduh=r=>el('a',{href:audio.get(r.id).url,download:namaFile(r.naskah.judul)}).click();
function pasang(r){kini=r;aud.src=audio.get(r.id).url;aud.playbackRate=laju;$('mket').textContent=(r.naskah.judul||'Tanpa judul')+' · '+namaSuara(r.naskah);tombol()}
const namaSuara=n=>n.mode==='satu'?n.suara:n.orang.map(o=>o.nama||o.suara).join(' & ');
function tombol(){const a=!!kini;for(const b of['putar','ulang','laju','bisu','unduh'])$(b).disabled=!a;if(!a)$('mket').textContent='Hasil suara WAV akan tampil di sini.';$('putar').innerHTML=aud.paused?I.main:I.jeda;$('putar').setAttribute('aria-label',aud.paused?'Putar rekaman':'Jeda rekaman');$('bisu').innerHTML=aud.muted?I.bisu:I.suara;$('bisu').setAttribute('aria-label',aud.muted?'Bunyikan':'Bisukan');$('laju').textContent=String(laju).replace('.',',')+'x';gambar()}
function gambar(){
  const c=$('gel'),W=c.clientWidth,H=c.clientHeight,r=devicePixelRatio||1,a=kini&&audio.get(kini.id),T=a?a.total:0,t=Math.min(aud.currentTime,T);
  $('waktu').innerHTML=`${jam(t)} <i>/</i> ${jam(T)}`;c.setAttribute('aria-valuemax',Math.round(T));c.setAttribute('aria-valuenow',Math.round(t));if(!W)return;
  if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=Math.round(W*r);c.height=Math.round(H*r)}
  const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);const n=Math.floor((W-24)/5);
  for(let i=0;i<n;i++){const h=a?Math.max(3,a.puncak[Math.floor(i/n*400)]*(H-20)):3;g.fillStyle=a?(i/n<t/T?'#e0483d':'#5b616a'):'#2f353c';g.beginPath();g.roundRect(12+i*5,(H-h)/2,3,h,1.5);g.fill()}
  if(!aud.paused)requestAnimationFrame(gambar);
}
aud.onplay=()=>{contoh.pause();tombol()};aud.onpause=aud.onended=aud.onseeked=aud.onloadedmetadata=()=>{tombol();if(!$('h-riwayat').hidden)gambarRiwayat()};
$('putar').onclick=()=>aud.paused?aud.play():aud.pause();$('ulang').onclick=()=>{aud.currentTime=0;aud.play()};$('bisu').onclick=()=>{aud.muted=!aud.muted;tombol()};
$('laju').onclick=()=>{const L=[1,1.25,1.5,2,.75];laju=L[(L.indexOf(laju)+1)%L.length];aud.playbackRate=laju;tombol()};$('unduh').onclick=()=>unduh(kini);
$('gel').onclick=e=>{if(kini)aud.currentTime=Math.max(0,Math.min(1,(e.offsetX-12)/($('gel').clientWidth-24)))*audio.get(kini.id).total};
$('gel').onkeydown=e=>{const d={ArrowRight:5,ArrowLeft:-5}[e.key];if(d&&kini){e.preventDefault();aud.currentTime=Math.max(0,aud.currentTime+d)}};
function dengar(n,alih){if(alih&&!contoh.paused&&contoh.nama===n)return contoh.pause();contoh.pause();aud.pause();contoh.nama=n;if(pakaiGemini())return dengarGemini(n);putarContoh('contoh/'+suara(n).asal.join('')+'.mp3')}
function putarContoh(src){const n=contoh.nama;contoh.src=src;contoh.play().catch(()=>{});$$('[data-suara]').forEach(b=>b.innerHTML=b.dataset.suara===n?I.jeda:I.main)}
// Contoh suara Gemini direkam sekali memakai key pengunjung, lalu disimpan di browser supaya tidak memotong jatah lagi.
let merekamContoh=false;
async function dengarGemini(n){
  if(merekamContoh)return;const simpanan=await caches.open('sn2-contoh').catch(()=>null),alamat='contoh-gemini/'+n;let r=await simpanan?.match(alamat);
  if(!r){
    if(mintaKunci())return;merekamContoh=true;$('salah').hidden=true;const b=$$('[data-suara]').find(b=>b.dataset.suara===n);b?.classList.add('tunggu');
    try{const h=await mintaGemini({kunci:kunci(),model:'gemini-3.8-flash-lite-tts',ucapan:[{teks:`Halo, saya ${n}. Seperti inilah suara saya saat membacakan naskahmu.`,suara:n,orang:0}],bahasa:'id-ID'});r=new Response(wav(h.p,h.sr));await simpanan?.put(alamat,r.clone()).catch(()=>{})}
    catch(e){$('salah').hidden=false;$('salah').textContent=e.message;return}
    finally{merekamContoh=false;b?.classList.remove('tunggu')}
  }
  if(contoh.nama!==n||!pakaiGemini())return;
  if(contoh.lama)URL.revokeObjectURL(contoh.lama);putarContoh(contoh.lama=URL.createObjectURL(await r.blob()));
}
contoh.onpause=contoh.onended=()=>$$('[data-suara]').forEach(b=>b.innerHTML=I.main);
addEventListener('resize',gambar);

// ---------- contoh & riwayat ----------
function gambarContoh(){
  $$('#jenis button').forEach(b=>b.classList.toggle('on',b.dataset.j===jenis));
  $('kartu2').replaceChildren(...CONTOH.filter(c=>jenis==='semua'||(jenis==='dialog')===!!c.baris).map(c=>{
    const t=c.baris?c.baris.map(([o,,x])=>c.orang[o][0]+': '+x).join(' '):c.teks,n=c.baris?c.baris.reduce((a,b)=>a+b[2].length,0):c.teks.length,b=el('button',{type:'button',onclick:()=>pakai(c)},'Pakai di Studio');b.insertAdjacentHTML('beforeend',I.serong);
    return el('article',{},el('div',{},`${c.kategori}  ·  ${c.baris?'Dialog':'Satu Suara'}  ·  `,el('span',{className:'mono',textContent:`~${Math.round(n/14.5)} dtk`})),el('h3',{textContent:c.judul}),el('p',{textContent:c.ket}),el('p',{className:'kut',textContent:t}),el('div',{},el('span',{textContent:c.baris?c.orang.map(o=>o[0]).join(' & '):'Suara: '+(pakaiGemini()?c.gemini:c.suara)}),b));
  }));
}
$$('#jenis button').forEach(b=>b.onclick=()=>{jenis=b.dataset.j;gambarContoh()});
function gambarRiwayat(){
  $('jumlah').textContent=riwayat.length+' rekaman';
  if(!riwayat.length)return $('tabel').replaceChildren(el('div',{className:'kosong'},'Belum ada rekaman. Hasil rekamanmu akan muncul di sini.',el('button',{textContent:'Buka Studio',onclick:()=>ke('studio')})));
  $('tabel').replaceChildren(el('table',{},el('thead',{},el('tr',{},...['Judul Naskah','Suara','Durasi','Ukuran','Waktu','Aksi'].map((t,i)=>el('th',{textContent:t,className:[2,3,5].includes(i)?'ka':''})))),el('tbody',{},...riwayat.map(r=>{
    const n=r.naskah,d=n.mode==='dialog',ada=audio.has(r.id),putar=kini===r&&!aud.paused,mu=el('button',{type:'button',className:'garis',onclick:()=>muat(n)});mu.innerHTML=I.ulang+'Muat Ulang';
    return el('tr',{},el('td',{},el('b',{textContent:n.judul||'Tanpa judul'}),el('small',{textContent:(d?'Dialog':'Satu Suara')+' · '+(d?n.baris.map(b=>b.teks).join(' '):n.teks).slice(0,120)})),el('td',{textContent:namaSuara(n)+' · '+(n.mesin==='gemini'?'Gemini '+(d||n.mutu===16?'Ekspresif':'Cepat'):n.mutu===8?'Cepat':'Halus')}),el('td',{className:'mono ka',textContent:jam(r.durasi)}),el('td',{className:'mono ka',textContent:r.ukuran<1e6?Math.round(r.ukuran/1024)+' KB':(r.ukuran/1048576).toLocaleString('id',{maximumFractionDigits:1})+' MB'}),el('td',{className:'mono',textContent:new Date(r.id).toLocaleString('id',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}),
      el('td',{},el('div',{className:'ax'},...(ada?[ib(putar?I.jeda:I.main,putar?'Jeda':'Putar',()=>{if(kini!==r)pasang(r);aud.paused?aud.play().then(gambarRiwayat):aud.pause()}),ib(I.unduh,'Unduh WAV',()=>unduh(r))]:[]),mu,ib(I.hapus,'Hapus dari riwayat',()=>{if(kini===r){aud.pause();aud.removeAttribute('src');kini=null;tombol()}lepas(r.id);riwayat=riwayat.filter(x=>x!==r);tulis('riwayat',riwayat);gambarRiwayat()}))));
  }))));
}
$('aturan').onclick=()=>$('lisensi').showModal();$('tutup').onclick=()=>$('lisensi').close();
gambarNaskah();tombol();ke(/^#(contoh|riwayat)$/.test(location.hash)?location.hash.slice(1):'studio');
}
