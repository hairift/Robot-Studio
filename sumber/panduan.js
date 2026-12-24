import { cari, tombol, lambang } from './elemen.js'

const materi = [
  [
    'Mulai dengan gerakan',
    'Pilih gerakan di pustaka dan tekan Spasi. Klik Gandakan untuk membuat salinan yang dapat diubah. Buat gerakan dari awal dengan tombol + pada pustaka.',
  ],
  [
    'Kamera dan pose',
    'Seret latar untuk memutar kamera, gulir untuk memperbesar, dan seret dengan tombol kanan untuk menggeser. Seret kepala atau lengan untuk mengatur sendi. Tahan Ctrl untuk kelipatan 5° atau Shift untuk pengaturan halus. Tahan Alt sambil menyeret lengan untuk mendekatkan titik yang dipegang ke penunjuk dalam batas sendi. Gunakan Cermin tangan untuk mengatur kedua tangan bersama.',
  ],
  [
    'Linimasa',
    'Setiap bingkai menyimpan durasi menuju pose, dalam milidetik. Seret balok untuk mengubah urutan. Seret ujung kanannya untuk mengubah durasi per 10 ms, atau per 1 ms dengan Shift. Tekan Ctrl saat mengeklik untuk memilih beberapa bingkai atau Shift untuk memilih rentang. Klik kanan untuk melihat perintah lainnya.',
  ],
  [
    'Pemutaran',
    'Seret penggaris untuk meninjau waktu tertentu. Tekan Spasi untuk memutar atau menjeda. L untuk mengulang, Home dan End menuju awal atau akhir, ← dan → untuk berpindah bingkai. Tombol + dan − mengatur skala, F menyesuaikan lebar, T menampilkan kurva. Kecepatan pratinjau tidak mengubah hasil ekspor.',
  ],
  [
    'Ekspresi OLED',
    'Pilih wajah di panel pose. Lanjutkan memakai ekspresi sebelumnya. Atur animasi agar berulang, sekali, atau bolak-balik. Buka Wajah untuk menggambar pada kisi 128 × 64, mengimpor gambar, dan mengelola berkas .h.',
  ],
  [
    'Simulasi',
    'Klik Simulasi untuk meninjau pengaruh kecepatan servo dan gravitasi. Gunakan tombol tangan untuk memberi dorongan. Simulasi hanya perkiraan. Periksa sudut, arah, beban, dan batas aman robot sebelum menerapkan gerakan pada perangkat.',
  ],
  [
    'Pintasan papan ketik',
    'Ctrl+Enter menambah bingkai. Ctrl+A memilih semua, Ctrl+C menyalin, Ctrl+X memotong, Ctrl+V menempel, Ctrl+D menggandakan, Delete menghapus. Ctrl+Z mengurungkan dan Ctrl+Y mengulangi. Ctrl+R mengatur ulang kamera, Ctrl+P mengaktifkan simulasi.',
  ],
  [
    'Berkas dan ekspor',
    'Klik nama proyek untuk membuat atau membuka berkas. Ctrl+O membuka proyek, Ctrl+S menyimpan .robotstudio, Ctrl+E mengekspor gerakan. Cadangan lokal hanya menyimpan sesi terakhir. Simpan salinan proyek sebelum mengganti sesi.',
  ],
]

export class Panduan {
  constructor(studio) {
    this.studio = studio
    this.dialog = document.createElement('dialog')
    this.dialog.id = 'bantuan'
    this.dialog.innerHTML = `
      <div class="atas"><h2>${lambang('BookOpen')} Pusat bantuan</h2>${tombol('tutup', 'X', 'Tutup')}</div>
      <label class="cari">${lambang('Search')}<input aria-label="Cari panduan" placeholder="Cari panduan dan pintasan…" type="search"></label>
      <div class="artikel"></div>
      ${tombol('tur', 'CirclePlay', 'Mulai tur interaktif', 'Mulai tur interaktif', 'utama')}`
    document.body.append(this.dialog)
    this.dialog.querySelector('input').oninput = (e) =>
      this.saring(e.target.value)
    this.saring('')
  }
  saring(kunci) {
    this.dialog.querySelector('.artikel').innerHTML =
      materi
        .filter((b) => b.join(' ').toLowerCase().includes(kunci.toLowerCase()))
        .map(([judul, isi]) => `<h3>${judul}</h3><p>${isi}</p>`)
        .join('') || 'Tidak ada hasil.'
  }
  tawarkan() {
    try {
      if (localStorage.getItem('robot-tur')) return
    } catch {
      /* Penyimpanan dinonaktifkan. */
    }
    cari('#pustaka').insertAdjacentHTML(
      'beforeend',
      `
      <div id="undangan">
        ${tombol('tur', 'CirclePlay', 'Mulai tur interaktif', 'Tur interaktif')}
        ${tombol('lewati', 'X', 'Lewati tur')}
      </div>`,
    )
  }
  selesai() {
    cari('#undangan')?.remove()
    cari('#tur')?.remove()
    cari('.sorot')?.classList.remove('sorot')
    try {
      localStorage.setItem('robot-tur', 'selesai')
    } catch {
      /* Tur tetap dapat dijalankan. */
    }
  }
  tur(i = 0) {
    this.dialog.close()
    this.selesai()
    const tahap = [
      [
        '#pustaka',
        'Pilih gerakan',
        'Coba klik gerakan bawaan. Gunakan Gandakan bila ingin mengubahnya.',
      ],
      [
        '#pose',
        'Atur pose',
        'Geser sudut kepala atau tangan pada gerakan proyek. Perhatikan perubahan pada robot.',
      ],
      [
        '#waktu',
        'Susun bingkai',
        'Tambah bingkai dengan Ctrl+Enter, ubah pose, lalu tekan Spasi untuk memutarnya.',
      ],
      [
        '#bilah nav',
        'Buat ekspresi',
        'Buka tab Wajah untuk menggambar dan memasang ekspresi OLED.',
      ],
      [
        '.kanan-atas',
        'Simpan hasil',
        'Klik Simpan untuk mengunduh proyek dan Ekspor untuk membuat kode gerak.',
      ],
    ]
    this.indeks = i
    if (!tahap[i]) return
    const [sasaran, judul, isi] = tahap[i]
    this.studio.tampilkanGerak()
    this.studio.panelKecil(
      ['#pustaka', '#pose'].includes(sasaran) ? sasaran : '',
    )
    cari(sasaran).classList.add('sorot')
    document.body.insertAdjacentHTML(
      'beforeend',
      `
      <section id="tur">
        <div class="atas"><strong>${i + 1}/${tahap.length} · ${judul}</strong>${tombol('lewati', 'X', 'Akhiri tur')}</div>
        <p>${isi}</p>
        ${tombol('lanjut', 'ChevronRight', 'Lanjut', i === tahap.length - 1 ? 'Selesai' : 'Lanjut', 'utama')}
      </section>`,
    )
  }
}
