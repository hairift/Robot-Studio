import { Bidang } from './piksel.js'
import { batasi } from './elemen.js'

export function tampilkan(kanvas, data, bayang) {
  const pena = kanvas.getContext('2d')
  const gambar = pena.createImageData(128, 64)
  const warna = new Uint32Array(gambar.data.buffer)
  for (let i = 0; i < 8192; i++)
    warna[i] = data[i] ? 0xffdcf35c : bayang?.[i] ? 0xff735233 : 0xff282013
  pena.putImageData(gambar, 0, 0)
}

export class Pelukis {
  alat = 'pensil'
  ukuran = 1
  riwayat = new WeakMap()
  constructor(kanvas, penanda, tinjau, simpan) {
    this.kanvas = kanvas
    this.penanda = penanda
    this.tinjau = tinjau
    this.simpan = simpan
    kanvas.oncontextmenu = (e) => e.preventDefault()
    kanvas.onpointerdown = (e) => {
      if (this.awal) return
      kanvas.setPointerCapture(e.pointerId)
      const [x, y] = this.posisi(e)
      const hapus = e.button === 2 || this.alat === 'penghapus'
      this.awal = { x, y, hapus, alat: hapus ? 'penghapus' : this.alat }
      this.lalu = [x, y]
      if (this.awal.alat === 'pilih' && this.area) {
        const r = this.area
        if (x >= r.x && x < r.x + r.lebar && y >= r.y && y < r.y + r.tinggi)
          this.awal.pindah = this.bidang.salin(r)
      }
      if (!this.awal.pindah) this.area = null
      if (this.awal.alat === 'teks') {
        const kata = prompt('Teks pada layar')
        if (!kata) return this.batal()
        const kanvas = document.createElement('canvas')
        kanvas.width = 128
        kanvas.height = 64
        const pena = kanvas.getContext('2d')
        pena.fillStyle = 'white'
        pena.font = 'bold ' + (8 + 4 * this.ukuran) + 'px sans-serif'
        pena.textBaseline = 'top'
        pena.fillText(kata, x, y)
        Bidang.dariGambar(pena).data.forEach((isi, i) => {
          if (isi) this.titik(i % 128, Math.floor(i / 128), 1)
        })
        this.selesai()
      } else this.gores(e)
    }
    kanvas.onpointermove = (e) => {
      if (this.awal) this.gores(e)
    }
    kanvas.onpointerup = () => {
      if (this.awal) this.selesai()
    }
    kanvas.onpointercancel = () => this.batal()
  }

  muat(data, bayang) {
    this.awal = null
    this.area = null
    this.data = data
    this.bayang = bayang
    if (!this.riwayat.has(data))
      this.riwayat.set(data, { batal: [], ulang: [] })
    this.sejarah = this.riwayat.get(data)
    this.batal()
  }
  batal() {
    this.awal = null
    this.bidang = new Bidang(Uint8Array.from(this.data))
    this.gambar()
  }
  posisi(e) {
    const kotak = this.kanvas.getBoundingClientRect()
    return [
      batasi(
        Math.floor(((e.clientX - kotak.left) * 128) / kotak.width),
        0,
        127,
      ),
      batasi(Math.floor(((e.clientY - kotak.top) * 64) / kotak.height), 0, 63),
    ]
  }
  titik(x, y, nilai) {
    this.bidang.titik(x, y, nilai)
    if (this.simetris) this.bidang.titik(127 - x, y, nilai)
  }
  gores(e) {
    const { x, y, alat, hapus, pindah } = this.awal
    let [u, v] = this.posisi(e)
    if (!['pensil', 'penghapus'].includes(alat)) this.bidang.data.set(this.data)
    if (e.shiftKey && ['kotak', 'elips', 'garis'].includes(alat)) {
      const d = Math.max(Math.abs(u - x), Math.abs(v - y))
      u = x + Math.sign(u - x) * d
      v = y + Math.sign(v - y) * d
    }
    const kuas = (a, b) => {
      const k = this.ukuran
      for (let i = 0; i < k; i++)
        for (let j = 0; j < k; j++)
          this.titik(a + i - (k >> 1), b + j - (k >> 1), hapus ? 0 : 1)
    }
    if (pindah) {
      const { lebar, tinggi } = pindah
      this.bidang.tempel({ ...pindah, bagian: null })
      this.area = {
        x: batasi(pindah.x + u - x, 0, 128 - lebar),
        y: batasi(pindah.y + v - y, 0, 64 - tinggi),
        lebar,
        tinggi,
      }
      this.bidang.tempel({ ...this.area, bagian: pindah.bagian })
    } else if (alat === 'pilih')
      this.area = {
        x: Math.min(x, u),
        y: Math.min(y, v),
        lebar: Math.abs(x - u) + 1,
        tinggi: Math.abs(y - v) + 1,
      }
    else if (alat === 'isi') {
      this.bidang.isi(u, v, 1)
      if (this.simetris) this.bidang.isi(127 - u, v, 1)
    } else if (['pensil', 'penghapus'].includes(alat))
      this.bidang.garis(...this.lalu, u, v, kuas)
    else this.bidang.bentuk(alat, x, y, u, v, kuas)
    this.lalu = [u, v]
    this.gambar()
  }
  gambar() {
    tampilkan(this.kanvas, this.bidang.data, this.bayang)
    this.penanda.hidden = !this.area
    if (this.area) {
      const { x, y, lebar, tinggi } = this.area
      Object.assign(this.penanda.style, {
        left: x / 1.28 + '%',
        top: y / 0.64 + '%',
        width: lebar / 1.28 + '%',
        height: tinggi / 0.64 + '%',
      })
    }
    this.tinjau(this.bidang.data)
  }
  selesai(rekam = true) {
    this.awal = null
    if (this.data.some((nilai, i) => nilai !== this.bidang.data[i])) {
      if (rekam) {
        this.sejarah.batal.push(Uint8Array.from(this.data))
        if (this.sejarah.batal.length > 100) this.sejarah.batal.shift()
        this.sejarah.ulang = []
      }
      this.bidang.data.forEach((nilai, i) => (this.data[i] = nilai))
      this.simpan()
    }
    this.gambar()
  }
  aksi(nama) {
    const data = this.bidang.data
    if (['ulang', 'batal'].includes(nama)) {
      const isi = this.sejarah[nama].pop()
      if (!isi) return
      this.sejarah[nama === 'ulang' ? 'batal' : 'ulang'].push(data.slice())
      data.set(isi)
      return this.selesai(false)
    }
    if (nama === 'balik') data.forEach((v, i) => (data[i] = 1 - v))
    if (nama === 'cermin') this.data.forEach((v, i) => (data[i ^ 127] = v))
    if (nama === 'salin' || nama === 'potong')
      this.salinan = this.bidang.salin(
        this.area || { x: 0, y: 0, lebar: 128, tinggi: 64 },
      )
    if (nama === 'hapus' || nama === 'potong')
      this.area ? this.bidang.tempel(this.area) : data.fill(0)
    if (nama === 'tempel' && this.salinan) {
      const { lebar, tinggi } = this.salinan
      this.area = {
        x: batasi(this.area?.x ?? 0, 0, 128 - lebar),
        y: batasi(this.area?.y ?? 0, 0, 64 - tinggi),
        lebar,
        tinggi,
      }
      this.bidang.tempel({ ...this.salinan, ...this.area })
    }
    this.selesai()
  }
}
