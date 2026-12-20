# Daftar Keinginanku (To Do List)

Aplikasi to do list dengan CRUD lengkap. Frontend memakai HTML, CSS, dan JavaScript biasa. Backend memakai Node.js tanpa paket tambahan, jadi tidak perlu `npm install`.

Aplikasi memilih tempat penyimpanan secara otomatis. Kalau backend hidup, data disimpan di server (file JSON). Kalau tidak, data disimpan di `localStorage` browser, jadi aplikasi tetap bisa dipakai, misalnya saat dibuka dari GitHub Pages.

## Fitur
- Create, tambah tugas dengan nama, kategori, prioritas, dan tenggat
- Read, daftar tugas dengan pencarian, filter status, pilihan urutan, dan ringkasan progres
- Update, ubah detail lewat dialog dan tandai selesai lewat kotak centang
- Delete, hapus satu tugas (bisa dibatalkan) atau semua tugas yang sudah selesai
- Responsif untuk desktop dan mobile, mendukung navigasi keyboard dan pembaca layar

## Cara menjalankan
Cara 1, hanya frontend. Buka `index.html` di browser, data tersimpan di browser.

Cara 2, frontend dan backend. Pastikan Node.js versi 20 atau lebih baru sudah terpasang, lalu jalankan.
```
cd server
npm start
```
Buka http://localhost:3000. Lencana di atas judul akan berubah menjadi "Data tersimpan di server".

Menjalankan tes API.
```
cd server
npm test
```

## Dokumentasi API
Semua respons berbentuk JSON. Keberhasilan memakai `{ "data": ... }`, kegagalan memakai `{ "galat": { "kode", "pesan", "rincian" } }`.

| Metode | Alamat | Keterangan | Status |
|---|---|---|---|
| GET | `/api/health` | Cek server hidup | 200 |
| GET | `/api/tugas?status=semua\|aktif\|selesai&q=kata` | Daftar tugas | 200, 400 |
| POST | `/api/tugas` | Buat tugas | 201, 400, 413, 415 |
| GET | `/api/tugas/:id` | Satu tugas | 200, 404 |
| PATCH | `/api/tugas/:id` | Ubah sebagian data | 200, 400, 404 |
| DELETE | `/api/tugas/:id` | Hapus satu tugas | 204, 404 |
| DELETE | `/api/tugas?status=selesai` | Hapus semua tugas selesai | 200, 400 |

Data tugas berisi `id`, `judul` (1 sampai 120 karakter), `kategori` (Kuliah, Organisasi, Usaha, Pribadi), `prioritas` (Rendah, Sedang, Tinggi), `tenggat` (kosong atau YYYY-MM-DD), `selesai`, `dibuat`, dan `diubah`.

## Memasang backend di hosting
1. Pasang folder `server` di layanan hosting Node.js, perintah start `node index.js`.
2. Atur environment variable `CORS_ORIGIN` ke alamat frontend, misalnya `https://username.github.io`.
3. Ubah `apiUrl` di `js/config.js` menjadi alamat server, misalnya `https://nama-server.onrender.com/api`.

Catatan, data disimpan di file JSON sehingga hosting gratis yang menghapus file saat restart akan ikut menghapus data.

## Struktur
```
index.html
css/style.css
js/config.js               alamat API
js/penyimpanan-lokal.js    simpan ke localStorage
js/penyimpanan-api.js      simpan lewat REST API
js/tampilan.js             menggambar daftar, dialog, dan pesan singkat
js/app.js                  logika CRUD, filter, dan penghubung antar bagian
server/index.js           titik masuk server
server/src/routes.js      daftar endpoint
server/src/validasi.js    aturan dan pemeriksaan data
server/src/store.js       penyimpanan file JSON
server/src/server.js      HTTP, CORS, body JSON, file statis, galat
server/test/api.test.js   tes API
```
