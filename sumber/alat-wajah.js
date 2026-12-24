import {
  createElement,
  Pencil,
  Eraser,
  Minus,
  Square,
  Circle,
  PaintBucket,
  Type,
  Scan,
  Undo2,
  Redo2,
  FlipHorizontal2,
  Contrast,
  Trash2,
  Copy,
  ClipboardPaste,
  ImageUp,
  Plus,
  FolderOpen,
  Download,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  ZoomOut,
  ZoomIn,
  Files,
  FileCode2,
  X,
  Save,
  ArrowLeft,
  Grid2X2,
  Layers2,
  BetweenVerticalStart,
} from 'lucide'

export const alat = {
  pensil: Pencil,
  penghapus: Eraser,
  garis: Minus,
  kotak: Square,
  elips: Circle,
  isi: PaintBucket,
  teks: Type,
  pilih: Scan,
}

export function tombol(aksi, ikon, judul, teks = '', kelas = '') {
  const simbol = createElement(ikon, {
    width: 17,
    height: 17,
    'stroke-width': 1.9,
    'aria-hidden': 'true',
  }).outerHTML
  return (
    '<button type="button" class="' +
    kelas +
    '" aria-label="' +
    judul +
    '" title="' +
    judul +
    '" data-w="' +
    aksi +
    '">' +
    simbol +
    teks +
    '</button>'
  )
}

export const miniatur = '<canvas width="128" height="64"></canvas>'
export const putar = (aktif) =>
  aktif
    ? tombol('putar', Pause, 'Jeda animasi')
    : tombol('putar', Play, 'Putar animasi')

export function tampilan() {
  return `
    <aside class="koleksi">
      <div class="deret"><strong>Pustaka wajah</strong><span class="jumlah"></span>
      ${tombol('baru', Plus, 'Buat wajah baru', '', 'utama-w')}</div>
      <input class="telusuri" type="search" placeholder="Cari ekspresi…" aria-label="Cari ekspresi">
      <div class="kategori deret"></div>
      <div class="daftar-w"></div>
      <div class="deret berkas-w">
      ${tombol('buka', FolderOpen, 'Buka tajuk C', 'Buka .h')}
      ${tombol('simpan', Save, 'Simpan tajuk C', 'Simpan .h')}
      ${tombol('tutup', X, 'Tutup tajuk')}
      </div>
      <input type="file" class="masukan-h" accept=".h" hidden>
    </aside>
    <section class="meja">
      <div class="deret judul-w"><strong></strong>
        ${tombol('nama', Pencil, 'Ubah nama')}${tombol('ganda', Files, 'Gandakan wajah')}${tombol('buang', Trash2, 'Hapus wajah')}
        <span class="ruang"></span>${tombol('impor', ImageUp, 'Impor gambar', 'Impor')}
        ${tombol('ekspor', FileCode2, 'Ekspor kode C wajah aktif', 'Kode C')}
      </div>
      <div class="deret perkakas">
        ${Object.entries(alat)
          .map(([kunci, ikon]) =>
            tombol(
              kunci,
              ikon,
              { pilih: 'Pilih dan geser', isi: 'Isi bidang' }[kunci] ||
                kunci[0].toUpperCase() + kunci.slice(1),
            ),
          )
          .join('')}
        <span class="pemisah"></span>
        ${tombol('batal', Undo2, 'Urungkan goresan (Ctrl+Z)')}${tombol('ulang', Redo2, 'Ulangi goresan (Ctrl+Y)')}
        ${tombol('salin', Copy, 'Salin piksel')}${tombol('tempel', ClipboardPaste, 'Tempel piksel')}${tombol('hapus', Trash2, 'Bersihkan piksel')}
      </div>
      <div class="bidang-w">
        <div class="kanvas-w">${miniatur}<i hidden></i></div>
      </div>
      <div class="deret ukuran-w">
        <span>128 × 64 · 1 bit</span>
        ${tombol('kisi', Grid2X2, 'Kisi piksel')}
        ${tombol('kecil', ZoomOut, 'Perkecil')}<output></output>${tombol('besar', ZoomIn, 'Perbesar')}
      </div>
      <div class="animasi-w">
        <div class="deret">
          <strong>Bingkai</strong><span class="nomor"></span>
          ${tombol('tambah', Plus, 'Tambah bingkai')}${tombol('duplikat', Copy, 'Gandakan bingkai')}
          ${tombol('kiri', ChevronLeft, 'Geser ke kiri')}${tombol('kanan', ChevronRight, 'Geser ke kanan')}
          ${tombol('hilang', Trash2, 'Hapus bingkai')}
          <span class="ruang"></span>
          ${tombol('bayang', Layers2, 'Bayangan bingkai sebelumnya')}
          <label><input type="number" aria-label="Bingkai per detik" min="1" max="30" class="kecepatan"> b/dtk</label>
          <div class="putar-w"></div>
        </div>
        <div class="bingkai-w"></div>
      </div>
    </section>
    <aside class="rincian-w">
      <strong>Pratinjau OLED</strong>
      <div class="contoh">${miniatur}</div>
      <div class="tubuh-w"></div>
      <div class="deret">
        ${tombol('pasang', Check, 'Terapkan ke pose', 'Terapkan ke pose', 'utama-w')}
      </div>
      <hr>
      <div class="deret"><strong>Ukuran kuas</strong><output class="satuan">1 px</output></div>
      <input class="kuas-w" type="range" aria-label="Ukuran kuas" min="1" max="12" value="1">
      <div class="deret">
      ${tombol('simetri', BetweenVerticalStart, 'Gambar simetris', 'Simetri')}
      ${tombol('cermin', FlipHorizontal2, 'Cerminkan gambar')}${tombol('balik', Contrast, 'Balik warna')}
      ${tombol('png', Download, 'Unduh PNG')}
      </div>
      <p>Klik kanan untuk menghapus. Tahan Shift saat menggambar bentuk agar sisi sama panjang.</p>
    </aside>
    <input class="masukan-gambar" type="file" accept="image/*" hidden>
    <dialog class="impor-w">
      <form method="dialog">
        <strong>Impor gambar</strong>${miniatur}
        <label>Ambang kecerahan <input type="range" min="1" max="255" value="128"></label>
        <label><input type="checkbox"> Baurkan piksel</label>
        <div class="deret">
          ${tombol('batal-impor', ArrowLeft, 'Batalkan impor', 'Batal')}
          ${tombol('terima', Check, 'Terapkan gambar', 'Terapkan', 'utama-w')}
        </div>
      </form>
    </dialog>
  `
}
