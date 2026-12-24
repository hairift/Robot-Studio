# Proyek, pemetaan dan ekspor

![Pusat proyek](proyek.png)

## Penyimpanan

Klik nama di bilah atas untuk mengganti nama, membuka proyek, membuat proyek baru atau mengelola panel. **Pusat proyek** memuat profil robot, proyek kosong, contoh dan lima salinan terakhir berdasarkan nama. Menyimpan dengan nama yang sama memperbarui salinan lokal. Menghapus salinan dari daftar tidak menghapus unduhan.

Aplikasi menyimpan sesi terakhir di penyimpanan lokal peramban. Riwayat proyek memakai IndexedDB. Kedua penyimpanan ini bergantung pada profil, izin, kuota dan lokasi aplikasi. Mode privat, pembersihan data atau pemindahan berkas HTML dapat membuatnya tidak tersedia. **Simpan** menghasilkan berkas .robotstudio yang dapat dibuka pada komputer lain.

Format proyek berupa JSON versi 1. Setiap proyek berisi nama, kode robot, pengaturan tampilan, gerakan dan wajah. Satu bingkai gerak memuat tiga sudut logis, durasi dalam milidetik, nama wajah dan modus animasi opsional. Satu gambar OLED disimpan dalam 2.048 angka heksadesimal. Aplikasi menerima berkas hingga 32 MB, 500 gerakan, 10.000 bingkai per gerakan, 512 wajah dan enam bingkai per wajah.

## Membaca proyek .sesproj

Gunakan **Buka proyek** dan pilih .sesproj. Masukkan tiga kanal yang dipisahkan koma dalam urutan kepala, lengan kanan dan lengan kiri. R1 sampai R4 dan L1 sampai L4 adalah kanal sumber. Tanda minus memakai sudut diam. Contoh `-,R1,L1` mempertahankan kepala di tengah dan memetakan dua kanal ke lengan.

Konversi menskalakan sudut 0–180° secara linear ke rentang sendi tujuan. Nama, durasi dan ekspresi khusus yang tersimpan dalam berkas ikut dibaca. Ekspresi bawaan yang hanya dirujuk namanya perlu dipilih ulang jika tidak tersedia. Kedelapan sudut asli tetap tersimpan di panel **Delapan servo**. Pemetaan tiga kanal hanya berlaku untuk pratinjau Mr Great. Geometri dan setelan papan asal tidak diimpor. Simpan hasil sebagai proyek baru. Berkas asal tetap utuh.

## Susunan Mr Great

| Sendi | GPIO | Sudut diam | Rentang studio |
| --- | --- | --- | --- |
| Kepala | 17 | 90° | 40–140° |
| Tangan kanan | 38 | 10° | 10–130° |
| Tangan kiri | 39 | 10° | 10–130° |

Urutan tersebut mengikuti struktur ServoStep pada perangkat tegar v1.1. Perintah KEEP pada pustaka diselesaikan menjadi sudut sebelumnya, dimulai dari posisi diam. Menjalankan urutan dengan posisi awal berbeda di perangkat dapat menghasilkan perilaku berbeda. Ekspresi OLED merupakan pasangan yang dipilih untuk studio.

## Memilih hasil ekspor

![Pilihan dan pratinjau kode untuk pengendali Mr Great](ekspor.png)

Pilih **Ekspor**, periksa kode, lalu salin atau unduh tajuk atau sketsa.

| Pilihan | Isi dan pemakaian |
| --- | --- |
| [Arduino .ino](arduino.md) | Sketsa mandiri berisi gerakan aktif, pin servo, ekspresi dan pengendali OLED. Pilih profil tiga atau delapan servo. |
| Mr Great v1.1 | langkah-studio.h memuat larik langkah_studio bertipe ServoController::ServoStep dan jumlah_studio. Ini hanya data gerakan. |
| C / Arduino | gerakan.h atau semua-gerakan.h memuat fungsi untuk gerakan aktif atau semua gerakan proyek. Sediakan fungsi penerima dengan parameter kepala, kanan, kiri, durasi, wajah dan modus. |
| OLED | face-bitmaps.h memuat makro FACE_LIST serta larik PROGMEM. Lihat [petunjuk pelukis](wajah.md) untuk menyunting berkas yang ada. |

Pada [pengendali v1.1](https://github.com/hairift/MrGreat-Robot-v1.1-main/blob/main/main/servo_controller.h), PlaySteps bersifat privat. Tempatkan langkah-studio.h di samping servo_controller.cc dan sertakan dengan `#include "langkah-studio.h"`. Untuk menguji urutan dalam pengendali, gunakan pemanggilan berikut di dalam cabang aksi yang dipilih pada tugas servo, sebagai pengganti pemanggilan urutan lama di cabang itu.

~~~cpp
PlaySteps(langkah_studio, jumlah_studio, true);
~~~

Tetap gunakan pemeriksaan aktif dan antrean pada pengendali. Jangan membalik ulang nilai tangan kiri. Pembuatan kode tidak mengubah perangkat tegar atau mengunggahnya. Agar layar menampilkan gambar, pengendali layar harus membaca format bitmap yang diekspor. Tajuk Arduino menggunakan Arduino.h. Proyek ESP-IDF murni memerlukan penyesuaian deklarasi dan cara menggambar.

Untuk menguji ekspor C tanpa memutar servo, ekspor contoh **Halo dunia** sebagai gerakan aktif. Sertakan gerakan.h pada program berikut. Keluaran berupa satu baris untuk setiap bingkai.

~~~c
#include <stdio.h>
#include "gerakan.h"

static void catat(int kepala, int kanan, int kiri, int durasi,
                  const char *wajah, const char *modus) {
    printf("%d %d %d %d %s %s\n", kepala, kanan, kiri, durasi, wajah, modus);
}

int main(void) {
    runGerak_1_Halo_duniaPose(catat);
    return 0;
}
~~~

## Jika terjadi masalah

- **Panggung kosong** — Periksa dukungan WebGL 2, aktifkan akselerasi grafis dan buka ulang berkas portabel. Untuk versi sumber, jalankan Vite agar model dapat dimuat.
- **Sudut terkunci** — Gandakan gerakan bawaan sebelum menyunting.
- **Berkas tidak terbuka** — Periksa versi proyek, nilai sudut dan jumlah piksel. Nama untuk tajuk harus sah sebagai pengenal C.
- **Penyimpanan langsung tidak muncul** — Gunakan unduhan salinan. Izin menulis berkas bergantung pada peramban.
