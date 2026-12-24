import '@fontsource-variable/inter/index.css'
import './studio.css'
import { cari, batasi, lambang, menu, tombol, pesan } from './elemen.js'
import { robot } from './robot.js'
import { Dokumen } from './dokumen.js'
import { Panel } from './panel.js'
import { Panggung } from './panggung.js'
import { Panduan } from './panduan.js'
import { Linimasa, perintahBingkai } from './linimasa.js'
import { RuangWajah } from './wajah.js'
import {
  proyekBaru,
  pulihkan,
  simpan,
  buka,
  ekspor,
  cadangkan,
} from './berkas.js'

import { pusatProyek, proyekKosong } from './pusat.js'
const perintahProyek = [
  ['pusat', 'Layers', 'Pusat proyek'],
  ['baru', 'FilePlus2', 'Proyek baru', 'Ctrl+N'],
  ['buka', 'FolderOpen', 'Buka proyek', 'Ctrl+O'],
  ['nama', 'Pencil', 'Ganti nama proyek'],
  ['simpan', 'Save', 'Simpan proyek', 'Ctrl+S'],
  ['ekspor', 'Download', 'Ekspor gerakan', 'Ctrl+E'],
  [],
  ['pustaka', 'PanelLeft', 'Panel pustaka'],
  ['pose', 'PanelRight', 'Panel pose'],
  ['tata', 'Maximize', 'Atur ulang panel'],
  [],
  ['tur', 'CirclePlay', 'Tur interaktif'],
  ['bantuan', 'BookOpen', 'Pusat bantuan', 'F1'],
]

class Studio extends Dokumen {
  constructor() {
    super()
    this.proyek = pulihkan() || proyekBaru()
    this.nomor = this.indeks = 0
    this.pilihan = new Set([0])
    this.panel = new Panel(this)
    this.panggung = new Panggung(cari('#panggung'), this)
    this.linimasa = new Linimasa(this)
    this.ruangWajah = new RuangWajah(cari('#wajah'), this)
    this.panduan = new Panduan(this)
    this.panduan.tawarkan()
    cari('#gerak').insertAdjacentHTML(
      'beforeend',
      `
      <div id="tirai" data-aksi="tutupPanel" hidden></div>
      <div id="panel-kecil">
        ${tombol('pustaka', 'Layers', 'Buka pustaka', 'Pustaka')}
        ${tombol('pose', 'SlidersHorizontal', 'Atur pose', 'Pose')}
      </div>`,
    )
    this.muat(this.proyek)
    document.addEventListener('click', (e) => {
      const pemicu = e.target.closest('[data-aksi]')
      if (!pemicu || pemicu.closest('#wajah,#panggung')) return
      this.jalankan(pemicu.dataset.aksi, pemicu)
    })
    document.addEventListener('keydown', (e) => this.pintasan(e))
    window.addEventListener('pagehide', () => cadangkan(this, true))
    window.addEventListener('resize', () => this.panelKecil(''))
  }
  pilihSendi(indeks) {
    this.sendi = indeks
    this.panel.sudut(this.pose)
  }
  tampilkanGerak() {
    this.mode(false)
  }
  mode(wajah, nama) {
    this.jeda()
    this.diWajah = wajah
    this.panelKecil('')
    cari('#gerak').hidden = wajah
    cari('#wajah').hidden = !wajah
    cari('[data-aksi="gerak"]').classList.toggle('aktif', !wajah)
    cari('[data-aksi="wajah"]').classList.toggle('aktif', wajah)
    if (wajah) {
      this.ruangWajah.perbarui()
      if (nama) this.ruangWajah.pilih(nama)
    } else this.lukis()
  }
  panelKecil(sasaran) {
    const kecil = matchMedia('(max-width:1000px)').matches
    cari('#tirai').hidden = !kecil || !sasaran
    for (const nama of ['#pustaka', '#pose'])
      cari(nama).classList.toggle('terbuka', kecil && nama === sasaran)
  }
  lukis() {
    this.panel.perbarui()
    this.linimasa.lukis()
    this.tinjau(this.pose)
    cadangkan(this)
  }
  tinjau(pose, indeks = this.indeks) {
    let nama = pose.wajah
    for (let i = indeks - 1; !nama && i >= 0; i--)
      nama = this.gerak.bingkai[i].wajah
    this.panggung.perbarui(
      pose,
      this.proyek.wajah.find((w) => w.nama === nama),
    )
  }
  cariWaktu(ms) {
    const daftar = this.gerak.bingkai
    let i = 0,
      sisa = ms
    while (i < daftar.length - 1 && sisa > daftar[i].durasi)
      sisa -= daftar[i++].durasi
    const asal = daftar[Math.max(0, i - 1)]
    const tujuan = daftar[i]
    const rasio = sisa / tujuan.durasi
    const sudut = asal.sudut.map((a, j) => a + (tujuan.sudut[j] - a) * rasio)
    this.waktu = ms
    this.tinjau({ ...tujuan, sudut }, i)
    this.linimasa.jam(true)
  }
  jeda() {
    cancelAnimationFrame(this.animasi)
    this.animasi = null
    cari('[data-aksi="putar"]').innerHTML = lambang('Play')
  }
  putar() {
    if (this.animasi) return this.jeda()
    if (this.waktu >= this.lama) this.waktu = 0
    let lalu = performance.now()
    cari('[data-aksi="putar"]').innerHTML = lambang('Pause')
    const detak = (kini) => {
      let ms = this.waktu + (kini - lalu) * Number(cari('#laju').value)
      lalu = kini
      if (ms >= this.lama && this.putarUlang) ms %= this.lama
      this.cariWaktu(Math.min(ms, this.lama))
      if (ms >= this.lama) this.jeda()
      else this.animasi = requestAnimationFrame(detak)
    }
    this.animasi = requestAnimationFrame(detak)
  }
  jalankan(aksi, pemicu, perluas = false) {
    const daftar = this.gerak.bingkai
    switch (aksi) {
      case 'pusat':
        return pusatProyek(this)
      case 'berkas':
        return menu(pemicu, perintahProyek)
      case 'baru':
        if (
          confirm(
            'Ganti sesi ini dengan proyek baru? Simpan salinan terlebih dahulu jika diperlukan.',
          )
        )
          this.muat(proyekKosong())
        break
      case 'buka':
        return buka(this)
      case 'nama': {
        const nama = prompt('Nama proyek', this.proyek.nama)?.trim()
        if (nama?.length > 256)
          return pesan('Nama proyek maksimal 256 karakter.')
        if (nama) this.ubah(() => (this.proyek.nama = nama), false)
        break
      }
      case 'simpan':
        return simpan(this)
      case 'ekspor':
        return ekspor(this)
      case 'bantuan':
        return this.panduan.dialog.showModal()
      case 'tutup':
        return this.panduan.dialog.close()
      case 'tur':
        return this.panduan.tur()
      case 'lewati':
        return this.panduan.selesai()
      case 'lanjut':
        return this.panduan.tur(this.panduan.indeks + 1)
      case 'gerak':
        return this.tampilkanGerak()
      case 'wajah':
        return this.mode(true)
      case 'lukis':
        return this.mode(true, this.pose.wajah)
      case 'pustaka':
      case 'pose':
        if (this.diWajah) this.tampilkanGerak()
        if (matchMedia('(max-width:1000px)').matches)
          this.panelKecil('#' + aksi)
        else cari('#gerak').classList.toggle('tanpa-' + aksi)
        break
      case 'tata':
        cari('#gerak').classList.remove('tanpa-pustaka', 'tanpa-pose')
        break
      case 'tutupPanel':
        return this.panelKecil('')
      case 'pilihGerak':
        return this.ganti(+pemicu.dataset.gerakan)
      case 'buat':
      case 'gantiNama':
      case 'hapusGerak':
      case 'gandakan':
        cari('#filter').value = ''
        this.kelola(aksi)
        this.panel.daftar()
        cari('#daftar-gerak .aktif')?.scrollIntoView({ block: 'nearest' })
        break
      case 'awal':
        return this.ubahPilihan((b) => (b.sudut = [...robot.diam]))
      case 'angkat':
        return this.ubahPilihan(
          (b) => (b.sudut = [b.sudut[0], robot.batas[1][1], robot.batas[2][1]]),
        )
      case 'salinPose':
        this.salinanPose = [...this.pose.sudut]
        return pesan('Pose disalin')
      case 'tempelPose':
        return this.salinanPose
          ? this.ubahPilihan((b) => (b.sudut = [...this.salinanPose]))
          : pesan('Salin pose terlebih dahulu.')
      case 'opsi':
        return menu(pemicu, perintahBingkai)
      case 'batal':
        return this.batal()
      case 'ulangi':
        return this.ulangi()
      case 'putar':
        return this.putar()
      case 'berhenti':
        this.jeda()
        this.pilih(0)
        return this.cariWaktu(0)
      case 'ulang':
        this.putarUlang = !this.putarUlang
        return this.linimasa.lukis()
      case 'kurva':
        this.kurva = !this.kurva
        return this.linimasa.lukis()
      case 'besar':
        return this.linimasa.perbesar(1.25)
      case 'kecil':
        return this.linimasa.perbesar(0.8)
      case 'pas':
        return this.linimasa.perbesar(0)
      case 'semua':
        this.tandai(
          daftar.map((_, i) => i),
          this.indeks,
        )
        return this.lukis()
      case 'sebelum':
      case 'sesudah':
      case 'pertama':
      case 'terakhir': {
        const tujuan = {
          sebelum: this.indeks - 1,
          sesudah: this.indeks + 1,
          pertama: 0,
          terakhir: daftar.length - 1,
        }
        this.pilih(batasi(tujuan[aksi], 0, daftar.length - 1), false, perluas)
        return this.linimasa.jam(true)
      }
      case 'salin':
        return this.salin()
      case 'potong':
        this.salin()
        return this.hapus()
      case 'hapus':
        return this.hapus()
      case 'kosong':
        return this.sisipkan([this.kosong()], this.urutan[0])
      case 'tambah':
        return this.sisipkan([this.pose])
      case 'duplikat':
        return this.sisipkan(this.urutan.map((i) => daftar[i]))
      case 'tempel':
        return this.sisipkan(this.salinan)
      case 'simulasi':
        return this.panggung.simulasikan()
      case 'kamera':
        return this.panggung.ulangKamera()
    }
  }
  pintasan(e) {
    if (e.defaultPrevented || cari('dialog[open]')) return
    const tombol = e.key.toLowerCase()
    const kontrol = e.ctrlKey || e.metaKey
    if (this.diWajah && !(kontrol && tombol === 's') && tombol !== 'f1') return
    if (
      e.target.matches('input, select, textarea, [contenteditable]') &&
      !(kontrol && ['s', 'o', 'e'].includes(tombol))
    ) {
      if (tombol === 'enter' || tombol === 'escape') e.target.blur()
      return
    }
    const aksi = kontrol
      ? {
          n: 'baru',
          o: 'buka',
          s: 'simpan',
          e: 'ekspor',
          z: e.shiftKey ? 'ulangi' : 'batal',
          y: 'ulangi',
          c: 'salin',
          x: 'potong',
          v: 'tempel',
          d: 'duplikat',
          a: 'semua',
          enter: 'tambah',
          0: 'pas',
          p: 'simulasi',
          r: 'kamera',
        }
      : {
          ' ': 'putar',
          f1: 'bantuan',
          arrowleft: 'sebelum',
          arrowright: 'sesudah',
          home: 'pertama',
          end: 'terakhir',
          l: 'ulang',
          t: 'kurva',
          '+': 'besar',
          '=': 'besar',
          '-': 'kecil',
          f: 'pas',
          delete: 'hapus',
          escape: 'tutupPanel',
        }
    if (!Object.hasOwn(aksi, tombol)) return
    e.preventDefault()
    this.jalankan(aksi[tombol], null, e.shiftKey)
  }
}

new Studio()
