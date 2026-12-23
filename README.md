# Jentik Nombor

<img src="logo.png" alt="Jentik Nombor" width="420">

Permainan tambah untuk murid 7 tahun. Pilih penutup botol yang betul dan jentik ke tempat kosong. Tanpa internet dan tanpa AI.

## Cara main
Klik dua kali `index.html`.

1. Tekan **Main**, tulis nama dan pilih gambar. Nama disimpan dalam peranti itu sahaja.
2. Di skrin utama, pilih budak lelaki atau perempuan, dan tekan penutup warna yang disukai.
3. Pilih **5 soalan** (tahap 1 hingga 4) atau **Tanpa had** (tahap naik sendiri).
4. Seret penutup ke arah tanda **?** dan lepas, atau tekan sahaja.
5. Kalau salah, penutup kecil keluar untuk dikira, dan murid cuba lagi.
6. Setiap jawapan betul memberi satu penutup bergambar untuk **Balang**. **Juara** menunjukkan papan juara kelas.

| Tahap | Jawapan | Tempat kosong |
|---|---|---|
| 1 | sampai 5 | jawapan |
| 2 | sampai 9 | jawapan |
| 3 | sampai 9 | mana-mana |
| 4 | sampai 18 | mana-mana |

## Untuk pembina
- `npm install` sekali, kemudian `npm run build`. Tambah `-- --audio` bila muzik berubah.
- `src/`: `sums.js` (soalan), `room.js` (kelas dan papan juara), `pupils.js` (budak dan tangan), `caps.js` (penutup), `pictures.js` (gambar), `main.js` (permainan).
- `bash tools/logo/make.sh <folder>` melukis logo, dan `resize.ps1` menyimpannya.
- Menggunakan Three.js (MIT), huruf Baloo 2 (OFL) dan huruf Readable (dibuat daripada Azim).
