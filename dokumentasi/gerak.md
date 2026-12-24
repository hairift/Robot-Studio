# Mengatur gerak Mr Great

## Pustaka dan kamera

Pada pembukaan pertama, **Halo dunia** memuat delapan pose sepanjang 3,4 detik. Cari **Menyapa** untuk membandingkannya dengan gerakan bawaan. Gerakan bawaan terkunci. Pilih **Gandakan** dan beri nama salinan untuk mulai mengubahnya. Tombol **+** pada pustaka membuat gerakan berisi satu pose.

Seret latar untuk mengorbit, seret dengan tombol kanan untuk bergeser dan gulir untuk mendekat. Pilih ikon bingkai sudut untuk mengatur ulang kamera. Tombol kamera menyimpan PNG. Tombol layar penuh memperbesar panggung.

![Pengaturan selubung pada tampilan transparan](selubung.png)

Ikon palet menyediakan tampilan utuh, transparan, terbuka dan kawat. Ubah warna aksen, sembunyikan tas atau penutup kepala, tampilkan kisi lantai dan busur sudut. Perubahan ini hanya memengaruhi tampilan. Gunakan **Pulihkan** untuk mengembalikan setelan awal.

## Pose

Klik dan seret kepala atau lengan. Tahan **Ctrl** untuk langkah 5°, **Shift** untuk gerak halus atau **Alt** saat menyeret lengan agar titik yang digenggam mendekati penunjuk. Lengan berputar pada satu sumbu. Jangkauannya berupa busur. Sudut juga dapat diisi langsung di panel **Atur pose**.

- **Awal** memulihkan semua sudut ke posisi diam. **Angkat** mengangkat kedua lengan tanpa mengubah arah kepala.
- **Cermin tangan** menggerakkan lengan pasangan dengan sudut logis yang sama. Pembalikan fisik tangan kiri dilakukan dalam perangkat tegar.
- **Salin pose** dan **Tempel pose** hanya memindahkan sudut. Gunakan salin bingkai untuk membawa durasi dan ekspresi juga.
- Pilih **Lanjutkan** untuk mempertahankan ekspresi sebelumnya. Atur animasi menjadi berulang, sekali atau bolak-balik. Ikon pensil membuka pelukis.

## Linimasa

![Gerak dan tiga kurva sudut](kurva.png)

Lebar balok menunjukkan durasi menuju pose. Warna toska menunjukkan kepala, biru tangan kanan dan ungu tangan kiri. Baris bawah memuat ekspresi. Klik penggaris untuk meninjau suatu waktu. Seret balok untuk mengubah urutan atau tepi kanannya untuk mengubah durasi per 10 milidetik. Tahan Shift untuk langkah 1 milidetik. Rentang setiap bingkai adalah 1 sampai 60.000 milidetik.

Gunakan Ctrl dan klik untuk menambah pilihan atau Shift dan klik untuk memilih rentang. Klik kanan untuk membuka menu bingkai. Pengaturan sudut berlaku pada seluruh pilihan. Menghapus semua bingkai menyisakan satu pose awal. Kecepatan pratinjau 0,25× sampai 2× tidak mengubah durasi ekspor.

| Tombol | Fungsi |
| --- | --- |
| Spasi, L | Putar atau jeda, ulangi pemutaran |
| ←, →, Home, End | Sebelumnya, berikutnya, pertama, terakhir |
| Ctrl+Enter, Ctrl+D, Delete | Tambah, gandakan, hapus |
| Ctrl+A, Ctrl+X, Ctrl+C, Ctrl+V | Pilih semua, potong, salin, tempel |
| Ctrl+Z, Ctrl+Y | Urungkan, ulangi tindakan |
| +, −, F, T | Perbesar, perkecil, sesuaikan lebar, tampilkan kurva |
| Ctrl+P, Ctrl+R | Simulasi, atur ulang kamera |
| Ctrl+N, Ctrl+O, Ctrl+S, Ctrl+E | Proyek baru, buka, simpan, ekspor |
| F1 | Pusat bantuan dan tur |

Pada peramban yang mengambil alih pintasan, pilih perintah dari menu nama proyek atau tombol pada panel. Di ponsel, buka **Pustaka** dan **Pose** dari bawah layar.

## Simulasi

![Pengendali simulasi dan dorongan](simulasi.png)

Pilih **Simulasi** lalu putar gerakan. Tombol tangan memberi dorongan dan tombol panah melingkar menegakkan robot. Bandingkan gerakan singkat dengan gerakan berdurasi lebih lama. Penggerak dibatasi hingga 320° per detik. Perubahan 120° memerlukan sedikitnya 375 milidetik pada laju itu, sehingga pratinjau fisika dapat tertinggal dari kurva.

Model fisika memakai engsel bermotor, gravitasi, tumbukan sederhana dan gesekan lantai. Dimensi diambil dari rakitan. Massa dan gesekan merupakan perkiraan. Kaki Mr Great tetap menyatu dengan badan. Hasil ini belum memodelkan kelonggaran mekanis, beban kabel, arus servo maupun tegangan baterai.
