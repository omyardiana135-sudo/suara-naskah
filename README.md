# Suara Naskah

Studio gratis untuk mengubah naskah jadi rekaman suara: https://omyardiana135-sudo.github.io/suara-naskah/

Suara dibuat di browser pengunjung dengan Supertonic 3, tanpa server dan tanpa API key. Tidak ada langkah build: ubah filenya, lalu push ke `main`.

- `index.html`, `gaya.css`: tampilan
- `app.js`: Studio, dialog, monitor, contoh, riwayat
- `data.js`: 30 suara, gaya bicara, contoh naskah, template draf
- `angka.js`: angka dan simbol jadi kata, pemotongan kalimat
- `worker.js`: mesin suara
- `contoh/`: cuplikan tiap suara

Model suara memakai lisensi OpenRAIL-M (`LISENSI-MODEL.txt`). Kode mesin suara diadaptasi dari contoh Supertonic berlisensi MIT (`LISENSI-CONTOH-SUPERTONIC.txt`).
