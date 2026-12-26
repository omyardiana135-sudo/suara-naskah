// Data tampilan: suara, gaya bicara, contoh naskah.
// Suara dengan satu `asal` adalah suara bawaan Supertonic 3; sisanya campuran rata dari beberapa suara bawaan.
const P='Perempuan',L='Laki-laki';
const SUARA=[
 ['Sari',P,['F1'],'Tenang & mantap','Panduan, narasi profesional'],
 ['Bagas',L,['M1'],'Ceria & energik','Promo, video penjelas, sapaan'],
 ['Citra',P,['F2'],'Cerah & riang','Konten sosial, iklan santai'],
 ['Bima',L,['M2'],'Dalam & berwibawa','Dokumenter, profil perusahaan'],
 ['Ratna',P,['F3'],'Jelas & resmi','Berita, iklan, presentasi'],
 ['Arya',L,['M3'],'Mantap & meyakinkan','Presentasi bisnis, pidato'],
 ['Maya',P,['F4'],'Lugas & ekspresif','Pelatihan, pengenalan produk'],
 ['Fajar',L,['M4'],'Lembut & ramah','Edukasi, tutorial, konten remaja'],
 ['Dewi',P,['F5'],'Halus & menenangkan','Buku audio, dongeng, relaksasi'],
 ['Galih',L,['M5'],'Hangat & bersahaja','Cerita malam, refleksi'],
 ['Ayu',P,['F1','F2']],['Intan',P,['F1','F3']],['Kirana',P,['F1','F4']],['Laras',P,['F1','F5']],['Melati',P,['F2','F3']],
 ['Putri',P,['F2','F4']],['Rani',P,['F2','F5']],['Tiara',P,['F3','F4']],['Wulan',P,['F3','F5']],
 ['Adit',L,['M1','M2']],['Damar',L,['M1','M3']],['Eka',L,['M1','M4']],['Gilang',L,['M1','M5']],['Hendra',L,['M2','M3']],
 ['Indra',L,['M2','M4']],['Jaka',L,['M2','M5']],['Krisna',L,['M3','M4']],['Panji',L,['M3','M5']],['Satria',L,['M4','M5']],['Yoga',L,['M1','M2','M3']]
].map(([nama,jk,asal,sifat,guna],_,a)=>{
  const ortu=asal.map(x=>a.find(b=>b[2].length===1&&b[2][0]===x)[0]);
  return{nama,jk,asal,sifat:sifat||'Campuran '+ortu.join(' + '),guna:guna||'Narasi umum'};
});
// Mesin suara gratis tidak menerima arahan emosi, jadi gaya mengatur tempo bicara dan panjang jeda.
const GAYA=[['Standar (otomatis)',1.05,1],['Natural & Jelas',1.02,1.05],['Penyiar Radio Hangat',.97,1.25],['Pembawa Berita Tegas',1.1,.8],['Host Podcast Santai',1.08,.95],['Ceria & Bersemangat',1.18,.7],['Tenang & Berwibawa',.94,1.35],['Lembut & Menenangkan',.9,1.45],['Dongeng Anak',.92,1.6],['Dramatis & Sinematik',.88,2],['Iklan Elegan & Premium',.95,1.4],['Edukasi & Tutorial',1,1.25],['Akrab & Bercanda Ringan',1.12,.85],['Serius & Formal',1,1.1],['Pelan & Intim',.85,1.6]].map(([nama,cepat,jeda])=>({nama,cepat,jeda}));
const BAHASA=[['id','Bahasa Indonesia (id-ID)'],['na','Deteksi Otomatis'],['en','English (en)'],['ms','Bahasa Melayu (pelafalan Indonesia)'],['jv','Bahasa Jawa (pelafalan Indonesia)']];
const CONTOH=[
 {kategori:'Iklan & Promo',judul:'Iklan Kopi Pagi',ket:'Naskah voiceover 20 detik bernuansa hangat untuk produk kopi lokal.',suara:'Bima',gaya:'Penyiar Radio Hangat',teks:'Pagi yang baik selalu dimulai dari aroma yang jujur. <breath> Biji arabika pilihan dari lereng Gayo, disangrai perlahan setiap fajar agar rasa cokelat dan karamelnya tetap utuh sampai di cangkirmu. Kopi Senja. Teman tenang sebelum hari dimulai.'},
 {kategori:'Berita & Edukasi',judul:'Buletin Berita Singkat',ket:'Pembukaan berita pagi bergaya tegas dan profesional.',suara:'Ratna',gaya:'Pembawa Berita Tegas',teks:'Selamat pagi. Kementerian Perhubungan melaporkan lonjakan penumpang kereta api jarak jauh sebesar dua belas persen menjelang akhir pekan panjang. Seluruh stasiun utama telah menambah jadwal keberangkatan dan memperketat layanan informasi di peron.'},
 {kategori:'Cerita & Audio',judul:'Dongeng Bintang Kecil',ket:'Potongan cerita pengantar tidur dengan intonasi lembut dan penuh kehangatan.',suara:'Dewi',gaya:'Dongeng Anak',teks:'Di balik awan biru yang mulai menguning, ada satu bintang kecil bernama Luma yang selalu penasaran dengan suara jangkrik di bumi. <breath> Setiap malam ia mengintip pelan, tersenyum mendengar lagu angin, lalu ikut tertidur pulas bersama seluruh kota.'},
 {kategori:'Trailer & Sinematik',judul:'Pembuka Dokumenter',ket:'Narasi dramatis bernada dalam untuk pembukaan video atau film pendek.',suara:'Hendra',gaya:'Dramatis & Sinematik',teks:'Tiga ribu meter di bawah permukaan laut, cahaya matahari tidak pernah sampai. <breath> Namun justru di kegelapan paling sunyi itu, kehidupan menemukan caranya sendiri untuk menyala.'},
 {kategori:'Podcast & Dialog',judul:'Obrolan Podcast Teknologi',ket:'Dialog 2 pembicara dengan selingan respon alami dan tawa ringan.',orang:[['Raka','Bagas','Host Podcast Santai'],['Nadia','Ratna','Natural & Jelas']],baris:[[0,'','Halo semuanya, balik lagi di obrolan malam. <breath> Nad, jujur aku masih kaget banget dengar hasil suara dari naskah tadi.'],[1,'','Iya kan, |yeah| sekarang jeda napas sama intonasinya udah kerasa natural banget, nggak kaku kayak mesin lama lagi.'],[0,'Akrab & Bercanda Ringan','Berarti buat bikin pembukaan podcast atau draf iklan, tinggal ketik naskah aja dong? <laugh>'],[1,'Ceria & Bersemangat','Betul banget, |mhm| bahkan kita bisa langsung atur gaya bicaranya per baris dialog sesuai mood yang diinginkan.']]},
 {kategori:'Podcast & Dialog',judul:'Dialog Skenario Kedai',ket:'Percakapan santai antara dua teman yang lama tidak bertemu.',orang:[['Dimas','Fajar','Host Podcast Santai'],['Tari','Citra','Akrab & Bercanda Ringan']],baris:[[0,'','Akhirnya sempat ketemu juga ya setelah hampir setahun cuma saling balas pesan singkat.'],[1,'','Gila sih, waktu cepat banget! <laugh> Eh, tapi kamu kelihatan jauh lebih santai sekarang.']]}
];
// Draf dari template, bukan AI: topik dimasukkan ke kerangka naskah sesuai jenisnya.
const DRAF=[
 {cocok:/berita|buletin|laporan|kabar/i,judul:'Berita',gaya:'Pembawa Berita Tegas',buat:t=>[`Selamat datang di kabar hari ini. Kita akan membahas ${t}.`,`Topik ini sedang ramai dibicarakan, dan ada beberapa hal penting yang perlu Anda ketahui. <breath> Pertama, apa yang sebenarnya terjadi. Kedua, siapa saja yang terdampak. Ketiga, apa langkah selanjutnya.`,`Itulah rangkuman singkat tentang ${t}. Sampai jumpa di kabar berikutnya.`]},
 {cocok:/dongeng|cerita|kisah/i,judul:'Cerita',gaya:'Dongeng Anak',buat:t=>[`Pada suatu malam yang tenang, dimulailah sebuah kisah tentang ${t}.`,`Awalnya semua terasa biasa saja. <breath> Sampai sebuah kejadian kecil mengubah segalanya, dan tidak ada yang bisa kembali seperti semula.`,`Dan sejak hari itu, kisah tentang ${t} selalu diceritakan kembali, dari satu malam ke malam berikutnya.`]},
 {cocok:/tutorial|cara|tips|edukasi|belajar|panduan/i,judul:'Tutorial',gaya:'Edukasi & Tutorial',buat:t=>[`Halo semuanya! Di video ini kita akan membahas ${t}.`,`Tenang, langkahnya mudah diikuti. <breath> Pertama, siapkan dulu semua yang dibutuhkan. Kedua, kerjakan pelan-pelan satu per satu. Ketiga, periksa lagi hasilnya sebelum selesai.`,`Gampang, kan? Kalau video ini membantu, simpan dan bagikan ke teman kamu ya!`]},
 {cocok:/trailer|dokumenter|sinematik|film|sejarah/i,judul:'Pembuka',gaya:'Dramatis & Sinematik',buat:t=>[`Ada hal-hal yang tidak pernah benar-benar kita pahami. <breath> Salah satunya, ${t}.`,`Di balik semua yang terlihat, tersimpan cerita yang jarang diungkap.`,`Inilah kisahnya.`]},
 {cocok:/./,judul:'Iklan',gaya:'Iklan Elegan & Premium',buat:t=>[`Pernah merasa ada yang kurang dari harimu? <breath> Mungkin ini jawabannya: ${t}.`,`Dibuat dengan perhatian pada hal-hal kecil, supaya kamu bisa menikmati hasilnya setiap hari.`,`Coba sekarang, dan rasakan sendiri bedanya.`]}
];
