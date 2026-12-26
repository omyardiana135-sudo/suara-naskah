// Ubah angka & simbol jadi kata Indonesia supaya dibaca benar.
const SAT=['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
function terbilang(n){
  if(n<12)return SAT[n];
  if(n<20)return SAT[n-10]+' belas';
  const f=(b,nama,se)=>{const h=Math.floor(n/b),s=n%b;return (h===1&&se?se:terbilang(h)+' '+nama)+(s?' '+terbilang(s):'')};
  if(n<100)return f(10,'puluh');
  if(n<1e3)return f(100,'ratus','seratus');
  if(n<1e6)return f(1e3,'ribu','seribu');
  if(n<1e9)return f(1e6,'juta');
  if(n<1e12)return f(1e9,'miliar');
  if(n<1e15)return f(1e12,'triliun');
  return eja(String(n));
}
const eja=s=>[...s].map(c=>SAT[+c]??c).join(' ');
function bacaAngka(s){
  // 1.250.000 = ribuan, 3,5 = desimal
  let [b,d]=s.split(',');
  if(/^\d{1,3}(\.\d{3})+$/.test(b))b=b.replace(/\./g,'');
  if(b.includes('.'))return b.split('.').map(bacaAngka).join(' titik ')+(d?' koma '+eja(d):'');
  const v=(b.length>1&&b[0]==='0')||b.length>15?eja(b):terbilang(+b);
  return v+(d?' koma '+eja(d):'');
}
const NUM='\\d+(?:\\.\\d+)*(?:,\\d+)?';
function rapikan(t){
  const r=(p,f,fl='gi')=>{t=t.replace(new RegExp(p,fl),f)};
  r('https?://(?:www\\.)?','');
  r('\\bRp\\.?\\s*('+NUM+')(?:,-)?(?:\\s*(ribu|rb|juta|jt|miliar|milyar|triliun|k)\\b)?',(_,n,s)=>bacaAngka(n)+(s?' '+({rb:'ribu',k:'ribu',jt:'juta',milyar:'miliar'}[s.toLowerCase()]||s.toLowerCase()):'')+' rupiah');
  r('\\$\\s*('+NUM+')(?:\\s*(ribu|juta|miliar|triliun))?',(_,n,s)=>bacaAngka(n)+(s?' '+s:'')+' dolar');
  r('\\b(pukul|jam)\\s+(\\d{1,2})[.:](\\d{2})\\b',(_,a,h,m)=>a+' '+terbilang(+h)+(+m?' lewat '+terbilang(+m)+' menit':''));
  r('\\bke-(\\d+)\\b',(_,n)=>+n===1?'pertama':'ke'+terbilang(+n));
  r('('+NUM+')\\s*%',(_,n)=>bacaAngka(n)+' persen');
  r('(\\d)\\s*[-–]\\s*(?=\\d)',(_,a)=>a+' sampai ');
  r('('+NUM+')\\s*(rb|jt)\\b',(_,n,s)=>bacaAngka(n)+(s.toLowerCase()==='rb'?' ribu':' juta'));
  r('('+NUM+')\\s*(km|kg|cm|mm|ml)\\b',(_,n,s)=>bacaAngka(n)+' '+{km:'kilometer',kg:'kilogram',cm:'sentimeter',mm:'milimeter',ml:'mililiter'}[s.toLowerCase()]);
  r('°\\s*C\\b',' derajat Celsius');
  r(NUM,(m,i,all)=>(/[a-z]/i.test(all[i-1]||'')?' ':'')+bacaAngka(m)+(/[a-z]/i.test(all[i+m.length]||'')?' ':''));
  r('&',' dan ');r('@',' at ');r('\\s\\+\\s',' tambah ');r('\\s=\\s',' sama dengan ');
  r('\\bdll\\b\\.?','dan lain-lain');r('\\bdsb\\b\\.?','dan sebagainya');r('\\byg\\b','yang');r('\\bdgn\\b','dengan');
  return t.replace(/[ \t]+/g,' ').trim();
}
// Potong naskah per kalimat; baris baru = jeda lebih panjang.
function potong(naskah){
  const out=[];
  for(const brs of naskah.split(/\n+/)){
    if(!/[\p{L}\p{N}]/u.test(brs))continue;
    let buf='';const isi=[];
    const push=()=>{if(buf.trim())isi.push(buf.trim());buf=''};
    for(let k of brs.trim().split(/(?<!\b(?:dr|Dr|Rp|Jl|No|H|Hj|Prof|Ir|Bp|Tn|Ny)\.)(?<=[.!?…]["'”’)]*)\s+/)){
      while(k.length>260){
        let p=Math.max(k.lastIndexOf(', ',240),k.lastIndexOf('; ',240));
        if(p<60)p=k.lastIndexOf(' ',240);
        if(p<1)p=240;
        push();isi.push(k.slice(0,p+1).trim());k=k.slice(p+1);
      }
      // kalimat pendek digabung supaya nadanya tidak patah
      if(buf&&(buf.length>=50||buf.length+k.length>220))push();
      buf+=(buf?' ':'')+k;
    }
    push();
    isi.forEach((teks,i)=>{if(/[\p{L}\p{N}]/u.test(teks))out.push({teks,baris:i===0&&out.length>0})});
  }
  return out;
}
