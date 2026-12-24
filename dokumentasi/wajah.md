# Menggambar ekspresi Mr Great

![Pustaka ekspresi, kanvas dan pratinjau dada Mr Great](wajah.png)

## Memasang wajah pada gerakan

1. Di tab **Gerak**, pilih bingkai tujuan. Jika gerakan berasal dari pustaka bawaan, gandakan gerakan itu lebih dahulu.
2. Buka **Wajah**. Gunakan pencarian atau kategori di kiri. Arahkan penunjuk ke gambar kecil untuk melihat animasinya.
3. Klik wajah untuk menyuntingnya. Pilih **Gandakan wajah** jika ingin mempertahankan versi lama. Semua pose yang merujuk nama yang sama memakai gambar yang sama.
4. Klik **Terapkan ke pose** untuk kembali ke linimasa. Di sana, pilih cara pemutaran animasi wajah.
5. Simpan proyek dengan **Ctrl+S**. Berkas proyek memuat gambar, urutan bingkai, kecepatan dan pemakaian ekspresi dalam gerakan.

Tombol **+** di pustaka membuat wajah kosong. Nama harus unik, diawali huruf Latin atau garis bawah dan hanya berisi huruf Latin, angka atau garis bawah. Akhiran `_1` sampai `_5` disediakan bagi bingkai animasi. Saat nama berubah, rujukan dalam gerakan proyek ikut berubah. Jika sebuah wajah dihapus, pose yang memakainya beralih ke wajah pertama yang masih ada.

## Menyunting piksel

Layar berukuran 128 × 64 piksel. Setiap piksel hanya punya dua keadaan, menyala atau padam. Warna biru kehijauan pada pratinjau menunjukkan piksel yang menyala. Putar model di panel pratinjau untuk memeriksa layar dari sudut lain.

| Alat | Pemakaian |
| --- | --- |
| Pensil dan penghapus | Seret untuk membuat goresan. Tombol kanan selalu menghapus. Atur ukuran kuas dari 1 sampai 12 piksel. |
| Garis, kotak dan elips | Tarik dari satu titik ke titik lain. Tahan Shift agar kedua dimensi sama panjang. Tekan Esc untuk membatalkan goresan. |
| Isi bidang | Klik bagian gelap. Bidang yang tersambung melalui sisi piksel akan menyala. |
| Teks | Klik posisi awal tulisan, lalu masukkan teks. Ukuran kuas memengaruhi besar huruf. |
| Pilih dan geser | Tarik persegi panjang lalu seret bagian dalamnya. Gunakan Ctrl+C, Ctrl+X, Ctrl+V dan Delete untuk menyalin, memotong, menempel atau membersihkan. Tanpa seleksi, operasi berlaku pada seluruh gambar. |
| Simetri | Pantulkan goresan baru terhadap sumbu vertikal. Tombol cermin membalik gambar yang sudah ada. |
| Balik warna | Tukar seluruh piksel menyala dan padam. |

Gunakan **Ctrl+Z** dan **Ctrl+Y** untuk mengurungkan atau mengulang goresan pada bingkai aktif. Setiap bingkai menyimpan hingga 100 langkah selama sesi penyuntingan. Riwayat goresan tidak ikut tersimpan dalam proyek. Gunakan tombol kisi di bawah kanvas untuk melihat batas piksel, lalu perbesar jika diperlukan.

## Membuat animasi

Satu wajah memuat satu hingga enam bingkai. Di baris **Bingkai**, klik **+** untuk menambah gambar kosong atau gandakan bingkai aktif. Gunakan panah untuk memindahkannya. Aktifkan ikon lapisan untuk melihat bayangan bingkai sebelumnya. Bayangan hanya tampak saat menyunting. Atur banyaknya bingkai per detik melalui kolom **b/dtk**. Tekan Spasi untuk menjeda atau melanjutkan pratinjau.

Contoh kedipan sederhana menggunakan empat bingkai. Gambar mata terbuka pada bingkai pertama. Gandakan, lalu ganti mata menjadi garis pada bingkai kedua. Salin mata terbuka ke dua bingkai berikutnya. Atur laju menjadi empat bingkai per detik agar kedipan berulang setiap detik.

## Mengimpor gambar dan mengekspor kode

- **Impor** menyesuaikan gambar ke layar tanpa mengubah perbandingan sisinya. Geser ambang kecerahan dan gunakan **Baurkan piksel** untuk meniru gradasi dengan sebaran titik. Klik **Terapkan** untuk mengganti gambar pada bingkai aktif.
- **Unduh PNG** menyimpan tampilan berwarna dari satu bingkai pada ukuran aslinya.
- **Kode C** mengunduh tajuk untuk satu wajah beserta seluruh bingkainya. **Simpan .h** memuat semua wajah di pustaka yang sedang terbuka.

## Menyunting tajuk C

Pilih **Buka .h** untuk membuka pustaka terpisah dari proyek. Format yang dikenali menggunakan larik `epd_bitmap_nama` sepanjang 1.024 byte. Setiap baris memuat 16 byte, dimulai dari kiri atas, dengan bit tertinggi berada di kiri. Bingkai tambahan memakai akhiran `_1` hingga `_5`. Makro `FACE_LIST` dapat memuat nama yang belum memiliki data gambar.

Tanda **●** menunjukkan perubahan tajuk yang belum disimpan. Pilih **Simpan .h**. Jika peramban mendukung akses tulis langsung, tersedia pilihan menimpa berkas asal atau mengunduh salinan. Peramban lain mengunduh salinan. Simpan cadangan sebelum mengganti tajuk dan periksa hasil kompilasi. Tajuk menyimpan pola bit dan nama. Kecepatan animasi diatur oleh perangkat tegar.

Pilih **Salin ke proyek** untuk memasukkan ekspresi aktif ke pustaka proyek. Jika namanya sudah ada, gandakan dengan nama baru lebih dahulu. Tutup pustaka tajuk dengan tombol **×** di dekat **Simpan .h**. Menyimpan proyek dengan **Ctrl+S** tidak menyimpan perubahan pada berkas tajuk yang terpisah.
