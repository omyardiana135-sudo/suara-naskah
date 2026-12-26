# Suara Naskah

Studio gratis untuk mengubah naskah jadi rekaman suara: https://omyardiana135-sudo.github.io/suara-naskah/

Ada dua mesin suara. Mesin Gratis (Supertonic 3) berjalan di browser pengunjung, tanpa server dan tanpa API key. Mesin Gemini memanggil Gemini TTS langsung dari browser dengan API key milik pengunjung, yang hanya disimpan di browser itu. Jangan pernah menulis API key di repo ini. Tidak ada langkah build: ubah filenya, lalu push ke `main`.

- `index.html`, `gaya.css`: tampilan
- `app.js`: Studio, dialog, monitor, contoh, riwayat
- `data.js`: 30 suara, gaya bicara, contoh naskah, template draf
- `angka.js`: angka dan simbol jadi kata, pemotongan kalimat
- `worker.js`: mesin Gratis
- `gemini.js`: mesin Gemini
- `contoh/`: cuplikan tiap suara

Model suara memakai lisensi OpenRAIL-M (`LISENSI-MODEL.txt`). Kode mesin suara diadaptasi dari contoh Supertonic berlisensi MIT (`LISENSI-CONTOH-SUPERTONIC.txt`).
