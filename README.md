# Robot Studio

[![Rilis](https://img.shields.io/github/v/release/hairift/Robot-Studio?label=rilis)](https://github.com/hairift/Robot-Studio/releases/latest)
[![Pengujian](https://github.com/hairift/Robot-Studio/actions/workflows/pengujian.yml/badge.svg)](https://github.com/hairift/Robot-Studio/actions/workflows/pengujian.yml)
[![Lisensi](https://img.shields.io/badge/lisensi-Hak%20milik-006e65)](LICENSE)

Robot Studio adalah aplikasi luring untuk menyusun gerakan robot dan menggambar ekspresi OLED. Robot pertama dalam koleksi ini adalah **Mr Great**, maskot Universitas Catur Insan Cendekia. Gerakkan kepalanya, atur kedua lengan, lalu lihat hasilnya pada rakitan tiga dimensi Draft 6.

![Penyunting gerakan Mr Great dengan tiga pengatur servo dan delapan bingkai sapaan](dokumentasi/gerak.png)

## Unduh dan jalankan

Pilih satu paket di [rilis terbaru](https://github.com/hairift/Robot-Studio/releases/latest). Semua paket memuat model, pustaka gerak, ikon, dan huruf. Gunakan peramban modern dengan WebGL 2. Pengguna akhir tidak perlu memasang Node.js, Go, Python, atau Blender.

| Sistem | Paket dan cara menjalankan |
| --- | --- |
| Windows x64 | [Robot-Studio.exe](https://github.com/hairift/Robot-Studio/releases/latest/download/Robot-Studio.exe) membuka aplikasi di peramban bawaan. [Arsip ZIP](https://github.com/hairift/Robot-Studio/releases/download/v1.1.0/Robot-Studio-v1.1.0-windows-x64.zip) juga menyertakan panduan. |
| Debian dan Ubuntu | [Unduh paket Debian](https://github.com/hairift/Robot-Studio/releases/download/v1.1.0/robot-studio_1.1.0_all.deb), lalu jalankan perintah di bawah dari folder unduhan. |
| Windows, Linux dan macOS | Simpan [Robot-Studio.html](https://github.com/hairift/Robot-Studio/releases/latest/download/Robot-Studio.html) lalu buka berkas itu dengan Edge atau Chrome. Paket satu berkas ini juga dapat dipindahkan ke komputer lain. |

~~~sh
sudo apt install ./robot-studio_1.1.0_all.deb
robot-studio
~~~

Peluncur Windows mengekstrak halaman ke folder lokal pengguna `%LOCALAPPDATA%\Robot Studio`. Peluncur belum ditandatangani secara digital. Cocokkan nilai SHA-256 dengan [daftar pemeriksaan rilis](https://github.com/hairift/Robot-Studio/releases/latest/download/SHA256SUMS.txt) menggunakan `Get-FileHash .\Robot-Studio.exe` atau `sha256sum Robot-Studio.html`.

## Arduino dan robot berkaki

[Unduh kedua contoh Arduino](https://github.com/hairift/Robot-Studio/releases/latest/download/Robot-Studio-Arduino.zip) atau buka [MrGreat.ino](arduino/MrGreat/MrGreat.ino) dan [DelapanServo.ino](arduino/DelapanServo/DelapanServo.ino) langsung di repositori.

Pilih **Ekspor → Arduino .ino** untuk mengubah gerakan aktif menjadi sketsa lengkap dengan animasi OLED. Untuk robot berkaki, klik nama proyek, lalu **Pusat proyek → Uji 8 servo**. Buka **Delapan servo** pada panel pose dan sesuaikan setiap kanal. Ikuti [panduan Arduino](dokumentasi/arduino.md) untuk memilih papan dan memeriksa pin.

![Ekspor sketsa Arduino untuk Mr Great](dokumentasi/arduino.png)

## Buat sapaan pertama

1. Tekan **Spasi** untuk melihat contoh **Halo dunia**. Klik bingkai ketiga dan seret tangan kanan pada robot. Kanan dan kiri mengikuti sudut pandang robot.
2. Aktifkan **Cermin tangan** untuk mengatur kedua lengan bersamaan. Ubah durasi atau seret tepi kanan balok.
3. Buka **Wajah**, pilih **Kedip**, lalu klik **Terapkan ke pose**. Layar di dada mengikuti ekspresi yang dipilih.
4. Tekan **T** untuk memeriksa kurva servo. Aktifkan **Simulasi** untuk meninjau respons sendi dan kontak dengan lantai.
5. Klik **Simpan** agar memperoleh berkas proyek lengkap. Klik **Ekspor** bila membutuhkan kode untuk perangkat tegar.

Untuk memulai dari satu pose, klik nama proyek lalu **Proyek baru**. Buka **Pusat proyek** untuk kembali ke contoh dan melihat lima proyek terbaru. Tekan **F1** untuk mencari petunjuk atau menjalankan tur.

## Ruang kerja

| Bagian | Kemampuan |
| --- | --- |
| [Model dan simulasi](dokumentasi/gerak.md) | Putar, geser, perbesar, simpan PNG, ubah warna, sembunyikan penutup, lihat komponen di balik selubung, uji dorongan dan tegakkan kembali. |
| [Gerakan dan linimasa](dokumentasi/gerak.md#linimasa) | 47 gerakan dari perangkat tegar, duplikasi, pose awal dan angkat, salin pose, pilihan jamak, potong, tempel, ubah urutan, pemutaran berulang, kurva tiga servo dan jalur wajah. |
| [Pelukis OLED](dokumentasi/wajah.md) | 12 ekspresi awal, kanvas 128 × 64, enam bingkai per wajah, simetri, teks, seleksi, bayangan bingkai, impor gambar dan penyuntingan tajuk C. |
| [Proyek dan perangkat tegar](dokumentasi/perangkat.md) | Pemulihan sesi, pemetaan kanal saat impor .sesproj, ekspor larik ServoStep, fungsi C dan peta bit. |
| [Pengembangan](dokumentasi/pengembangan.md) | Susunan kelas, penambahan profil robot, pengujian, pembuatan model dan paket rilis. |

![Kurva servo, jalur wajah dan pose yang sedang disunting](dokumentasi/kurva.png)

![Pelukis ekspresi dengan pratinjau layar dada](dokumentasi/wajah.png)

<details>
<summary>Lihat pusat proyek, simulasi, tampilan transparan, ekspor dan layar ponsel</summary>

![Lima proyek terbaru disimpan di peramban masing-masing](dokumentasi/proyek.png)
![Pratinjau fisika](dokumentasi/simulasi.png)
![Akses ke komponen di balik selubung](dokumentasi/selubung.png)
![Pratinjau ekspor kode](dokumentasi/ekspor.png)
<img src="dokumentasi/ponsel.png" alt="Penyunting di layar sempit" width="320">

</details>

## Jalankan dari kode sumber

Gunakan Node.js 22.18 atau yang lebih baru dan npm. Jalankan perintah berikut, lalu buka alamat lokal yang ditampilkan Vite.

~~~sh
git clone https://github.com/hairift/Robot-Studio.git
cd Robot-Studio
npm ci
npm test
npm run dev
~~~

## Cakupan versi 1.1

Model 3D, simulasi, batas sendi dan 47 gerakan bawaan mengikuti Mr Great. Untuk robot berkaki, tersedia delapan kanal terpisah per bingkai serta empat pilihan susunan pin. Studio belum menampilkan model 3D atau simulasi langkah robot berkaki. Gerak kepala dan tangan tidak otomatis menjadi pola berjalan.

Studio menghasilkan sketsa yang diunggah secara terpisah melalui Arduino IDE. Simulasi memakai perkiraan massa, gesekan dan bentuk tumbukan. Uji fisik masih diperlukan untuk setiap rakitan.

## Keluarga Mr Great dan atribusi

- [MrGreat-3DModel](https://github.com/hairift/MrGreat-3DModel) menyediakan rakitan Blender Draft 6 beserta berkas cetak.
- [MrGreat-Robot-v1.1-main](https://github.com/hairift/MrGreat-Robot-v1.1-main) menyediakan data gerakan dan susunan pengendali servo.
- [Robot-ML](https://github.com/hairift/Robot-ML) menjadi acuan rentang sendi dan arah rotasi.
- [mrgreat-iot-minirobot-v1.0](https://github.com/hairift/mrgreat-iot-minirobot-v1.0) memuat versi awal perangkat tegar.

Hak cipta © 2026 Muhammad Arif Triyana. Baca [lisensi hak milik](LICENSE) serta [atribusi dan lisensi komponen lain](NOTICE).
