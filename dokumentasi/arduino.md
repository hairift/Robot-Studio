# Arduino untuk tiga dan delapan servo

Gunakan sketsa ini untuk menjalankan satu gerakan beserta ekspresi layar tanpa aplikasi di komputer. Sketsa berdiri sendiri. Mengunggahnya ke papan mengganti program yang sedang berjalan, termasuk fungsi suara, jaringan dan IoT jika sebelumnya ada. Untuk mempertahankan aplikasi Mr Great v1.1, gunakan [ekspor tabel gerakan](perangkat.md) dan integrasikan ke kode perangkat tegar yang ada.

## Memilih contoh

| Sketsa | Tujuan |
| --- | --- |
| [MrGreat.ino](../arduino/MrGreat/MrGreat.ino) | Sapaan delapan bingkai pada ESP32-S3, dengan kepala dan dua lengan. Servo kiri dibalik di dalam sketsa. |
| [DelapanServo.ino](../arduino/DelapanServo/DelapanServo.ino) | Uji tiga bingkai pada S2 Mini. Sudut awal 90°, kemudian 85° dan 95° secara bergantian, lalu kembali ke 90°. Contoh ini untuk memeriksa kanal, bukan pola berjalan. |

Di dalam arsip Arduino, kedua folder sketsa ada di folder arduino. Jika mengunduh satu berkas, letakkan di folder dengan nama yang sama tanpa akhiran .ino. Gunakan paket papan **esp32 oleh Espressif Systems** versi 3.x. Sketsa memakai Arduino.h, Wire.h dan LEDC bawaan. Tidak diperlukan pustaka servo atau OLED tambahan.

## Membuat sketsa dari proyek

1. Klik nama proyek, lalu **Pusat proyek**. Pilih **Contoh sapaan** atau **Uji 8 servo**.
2. Atur sudut, durasi dan wajah pada setiap bingkai. Untuk robot berkaki, buka **Delapan servo** di panel kanan. Nilai ini tersimpan bersama proyek dan mengikuti bingkai ketika dipindah atau digandakan. Bingkai tanpa nilai khusus memakai 90° di semua kanal. Bila perlu gunakan **Netralkan pilihan**.
3. Pilih **Ekspor**, lalu pilih baris **Arduino .ino** yang sesuai. Tinjau urutan GPIO, termasuk dua pin layar. Perubahan pin di dialog hanya berlaku untuk unduhan saat ini. Studio menolak pin ganda, tetapi tidak dapat memastikan ketersediaan pin fisik pada setiap papan.
4. Pilih **Unduh .ino**. Sketsa memuat gerakan aktif, durasi, modus animasi dan hanya ekspresi yang digunakan. Gambar sudah tersusun menurut halaman vertikal SSD1306. Jika ekspresi belum tersedia, pilih ulang di panel pose.
5. Buka sketsa di Arduino IDE. Pilih papan yang cocok dan jalankan verifikasi terlebih dahulu. Periksa arah, posisi netral, rentang pulsa dan batas mekanis setiap servo sebelum mengunggah.

![Delapan sudut independen pada bingkai kedua](delapan.png)

## Susunan awal GPIO

| Pilihan | GPIO servo sesuai urutan | SDA, SCL |
| --- | --- | --- |
| Mr Great · ESP32-S3 | 17, 38, 39 | 10, 9 |
| Delapan servo · S2 Mini | 1, 2, 4, 6, 8, 10, 13, 14 | 33, 35 |
| Delapan servo · V1 | 15, 2, 23, 19, 4, 16, 17, 18 | 21, 22 |
| Delapan servo · V2 | 4, 5, 6, 7, 15, 16, 17, 18 | 8, 9 |
| Delapan servo · V3 | 4, 5, 6, 7, 10, 11, 12, 13 | 8, 9 |

Urutan Mr Great adalah kepala, kanan dan kiri. Urutan robot berkaki adalah **R1, R2, L1, L2, R4, R3, L3, L4**. V1 sampai V3 adalah pilihan pemetaan pin. Papan harus menyediakan delapan kanal PWM yang tersedia dan seluruh GPIO yang dipilih. Atur larik terbalik untuk menyesuaikan arah mekanis. Sketsa menggunakan PWM 50 Hz dengan rentang awal 500–2.500 mikrodetik. Sesuaikan pulsaMin dan pulsaMaks untuk perangkat masing-masing.

## Kompilasi dan pemutaran

Dari akar repositori, dengan Arduino CLI dan inti esp32 3.3.7 terpasang, gunakan perintah berikut.

~~~sh
arduino-cli compile --fqbn esp32:esp32:esp32s3 arduino/MrGreat
arduino-cli compile --fqbn esp32:esp32:lolin_s2_mini arduino/DelapanServo
~~~

Setelah sketsa terpasang, buka monitor serial pada 115200 baud. Untuk papan yang memakai USB langsung, sesuaikan pengaturan USB CDC pada Arduino IDE dengan sambungan yang digunakan.

- Kirim **G** untuk memulai satu putaran. Servo belum diberi sinyal hingga perintah ini diterima. Saat diaktifkan, servo mendapat perintah posisi awal yang tersimpan di sketsa.
- Kirim **X** untuk menghentikan urutan dan melepas sinyal PWM. Beban tidak lagi ditahan. Perintah ini tidak memutus catu daya.
- Setelah bingkai terakhir, servo tetap menahan pose sampai menerima X. Kirim G untuk memutar ulang. Perpindahan antartarget dibatasi 320° per detik sehingga beberapa langkah bisa berlangsung lebih lama daripada durasi linimasa. Posisi awal fisik tidak diukur.

Layar yang dituju adalah SSD1306 128 × 64 melalui I²C di alamat 0x3C. Jika layar tidak menjawab, sketsa tetap dapat memutar gerak. Sesuaikan nilai alamat bila modul memakai alamat berbeda. Setiap bingkai gambar memerlukan 1.024 byte di memori program. Jika hasil ekspor terlalu besar, kurangi jumlah gambar yang dipakai gerakan tersebut.
