# Pengembangan Robot Studio

## Menyiapkan lingkungan

Gunakan Node.js 22.18 atau lebih baru. Dari akar repositori jalankan `npm ci`, kemudian `npm run dev`. Model sudah tersedia di publik sehingga Blender tidak diperlukan untuk menjalankan aplikasi.

| Perintah | Hasil |
| --- | --- |
| npm test | Pengujian proyek, operasi dokumen, model, simulasi, ekspor dan gambar |
| npm run build | Keluaran situs statis di dist |
| npm run portabel | Halaman luring di rilis/Robot-Studio.html beserta salinan terkompresi untuk peluncur |
| npm run antarmuka | Pengujian halaman portabel dengan Playwright dan pembuatan ulang tangkapan layar dokumentasi |
| npm run paket | Pembuatan halaman portabel, peluncur Windows, ZIP, paket Debian dan daftar SHA-256 |

Pengujian antarmuka memakai Edge terpasang. Untuk Chrome, atur variabel lingkungan PERAMBAN menjadi chrome. Jalankan perintah portabel sebelum uji antarmuka. Pembuatan paket memerlukan Python 3.11 dan Go 1.25 pada jalur perintah. Paket Windows menggunakan pustaka standar Go. Peluncur Debian memanggil xdg-open. Versi aplikasi dicatat di package.json dan alat/paket.py.

## Pembagian tanggung jawab

| Berkas dalam sumber | Tanggung jawab |
| --- | --- |
| utama.js, dokumen.js | Studio mengoordinasikan mode, waktu dan pintasan. Dokumen mengatur pilihan, pose serta riwayat perubahan. |
| proyek.js, pusat.js, berkas.js | Penyimpan memeriksa dan mengemas data. RiwayatProyek menangani salinan lokal. Operasi unduhan dan ekspor terpisah dari kelas dokumen. |
| sketsa.js | Peta GPIO, pemadatan gambar per halaman OLED dan pembuatan sketsa tiga atau delapan servo. |
| robot.js, gerak.json, gerakan.js | Profil robot, data langkah, dan pembuatan gerak bawaan. |
| panggung.js, panel-panggung.js, simulasi.js | Panggung merender model dengan Three.js. PanelPanggung menangani kendali visual. Simulasi menghitung gerak benda tegar dengan cannon-es. |
| panel.js, linimasa.js, panduan.js, elemen.js | Panel pustaka dan pose, penggaris, kurva, bantuan dan komponen umum. |
| wajah.js, alat-wajah.js, pelukis.js, piksel.js | RuangWajah mengelola ekspresi. Pelukis menangani masukan penunjuk. Bidang menjalankan operasi piksel. |
| ekspresi.js, tajuk.js | Pembuatan ekspresi awal dan konversi tajuk C. |

Nama internal, komentar dan panduan menggunakan bahasa Indonesia. Nama API peramban, simbol C milik perangkat, format pertukaran, nama paket dan berkas standar alat mengikuti konvensi asalnya. Teks lisensi pihak ketiga dipertahankan utuh dalam NOTICE.

## Memperbarui rakitan dan gerak

Jalankan dari akar proyek. Ganti jalur contoh sesuai letak salinan repositori terkait. Gunakan Blender 5.3 dengan adegan utuh Draft 6 sebagai adegan aktif.

~~~sh
blender -b "jalur/Draft 6 (Perbaikan Dada) Robot UCIC.blend" -P alat/ekspor_model.py
python alat/ambil_gerak.py jalur/main/servo_controller.cc
~~~

Eksportir Blender memisahkan sisi kiri dan kanan pada bidang tengah, menerapkan pengubah jala dan membuat kelompok Kepala, Kanan, Kiri, Badan dan Dalam. Koordinat sumber dalam meter. Sumbu tegak GLB adalah Y dan arah depan positif Z. Tinggi poros kepala 0,2497 m dan bahu 0,2201 m. Jalankan pengujian lalu periksa warna, layar dan gerakan dari beberapa sudut.

Pengambil gerak membaca konstanta serta urutan SEQ dan MOVE v1.1. Nama Indonesia dan pasangan ekspresi mengikuti urutan deklarasi pada versi tersebut. Bila susunan berubah, cocokkan kembali setiap nama dan jangan hanya mengandalkan jumlah gerakan. Periksa perubahan gerak.json sebelum menerbitkan.

## Menambahkan robot

1. Tambah profil di koleksi pada robot.js. Tentukan kode tetap, nama, model, nama sendi, batas, posisi diam dan pin.
2. Sediakan model GLB terpisah dan definisi poros. Sesuaikan pemilih profil berdasarkan kode proyek. Model pratinjau memilih Mr Great secara tetap.
3. Untuk jumlah sendi berbeda, ubah validasi proyek, aturan cermin, jalur kurva, pengarah sendi, letak OLED dan model simulasi. Buat penghasil kode yang sesuai dengan perangkat tujuan.
4. Sertakan model baru dalam alat/portabel.js, tambahkan pengujian untuk data lama dan baru, lalu periksa paket luring sebelum rilis.

Menambahkan satu entri koleksi saja belum cukup untuk menggerakkan rakitan baru.

## Sketsa Arduino

Jalankan `npm run contoh` untuk membuat ulang kedua sketsa dari data contoh. Pengujian membandingkan isi sketsa dengan keluaran generator. Lihat [panduan kompilasi](arduino.md).

## Pemeriksaan rilis

Jalankan pengujian unit, bangun berkas portabel dan uji antarmuka. Periksa gambar di dokumentasi. Bangun ulang paket agar arsip memuat panduan terbaru. Bandingkan isi ZIP, nilai SHA-256 dan hasil `dpkg-deb --info` serta `dpkg-deb --contents` dengan berkas yang diharapkan. Alur GitHub Actions menguji permintaan penggabungan dan perubahan pada main. Penerbitan rilis dilakukan terpisah.

Pengujian perangkat lunak tidak menggantikan verifikasi pada rakitan fisik. Catat jenis servo, arah, batas dan selisih gerak aktual saat menguji perangkat.
