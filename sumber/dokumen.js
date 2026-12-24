import { bawaan } from './gerakan.js'
import { robot } from './robot.js'
import { batasi, pesan } from './elemen.js'

export class Dokumen {
  sendi = 0
  pesan = pesan
  salinan = []
  cermin = false

  get terkunci() {
    return this.nomor < 0
  }
  get gerak() {
    return this.terkunci ? bawaan[-this.nomor - 1] : this.proyek.gerakan[this.nomor]
  }
  get pose() {
    return this.gerak.bingkai[this.indeks]
  }
  get urutan() {
    return [...this.pilihan].sort((a, b) => a - b)
  }
  get lama() {
    return this.gerak.bingkai.reduce((jumlah, b) => jumlah + b.durasi, 0)
  }
  akhir(indeks) {
    return this.gerak.bingkai.slice(0, indeks + 1).reduce((jumlah, b) => jumlah + b.durasi, 0)
  }
  muat(proyek) {
    this.proyek = proyek
    this.sebelumSeret = null
    this.riwayat = []
    this.ulangan = []
    this.ganti(0)
    this.tampilkanGerak()
  }

  // Perubahan gerak tidak perlu membuat salinan matriks piksel yang besar.
  rekam(denganWajah = false) {
    const { wajah, ...lain } = this.proyek
    return {
      proyek: { ...structuredClone(lain), ...(denganWajah && { wajah: structuredClone(wajah) }) },
      nomor: this.nomor,
      indeks: this.indeks,
      pilihan: new Set(this.pilihan),
    }
  }
  pulihkan(dari, ke) {
    if (!dari.length) return
    this.jeda()
    const salinan = dari.pop()
    ke.push(this.rekam(Boolean(salinan.proyek.wajah)))
    salinan.proyek.wajah ??= this.proyek.wajah
    Object.assign(this, salinan)
    this.patokan = null
    this.sebelumSeret = null
    this.waktu = this.akhir(this.indeks)
    this.lukis()
    if (this.diWajah) this.ruangWajah.perbarui()
  }
  batal() {
    this.pulihkan(this.riwayat, this.ulangan)
  }
  ulangi() {
    this.pulihkan(this.ulangan, this.riwayat)
  }
  catat(sebelum) {
    this.riwayat.push(sebelum)
    if (this.riwayat.length > 70) this.riwayat.shift()
    this.ulangan = []
    this.waktu = this.akhir(this.indeks)
    this.lukis()
  }
  ubah(tindakan, denganWajah = true) {
    this.jeda()
    const sebelum = this.rekam(denganWajah)
    tindakan()
    this.catat(sebelum)
  }
  sunting(tindakan) {
    if (this.terkunci) return pesan('Gandakan gerakan bawaan untuk menyunting.')
    this.ubah(tindakan, false)
  }
  ganti(nomor) {
    this.nomor = nomor
    this.skala = 1
    this.tandai([0])
    this.waktu = 0
    this.lukis()
  }
  kelola(aksi) {
    const daftar = this.proyek.gerakan
    if (aksi === 'hapusGerak') {
      if (this.terkunci || daftar.length === 1) return pesan('Sisakan satu gerakan proyek.')
      if (confirm(`Hapus gerakan “${this.gerak.nama}”?`))
        this.sunting(() => {
          daftar.splice(this.nomor, 1)
          this.nomor = 0
          this.tandai([0])
        })
      return
    }
    const ganti = aksi === 'gantiNama'
    if (ganti && this.terkunci) return
    const salin = aksi === 'gandakan'
    const awal = ganti ? this.gerak.nama : salin ? this.gerak.nama + ' salinan' : 'Gerakan baru'
    let usulan = awal,
      hitung = 2
    const ada = (nama) =>
      [...daftar, ...bawaan].some((g) => g.nama.toLowerCase() === nama.toLowerCase())
    while (!ganti && ada(usulan)) usulan = awal + ' ' + hitung++
    const nama = prompt('Nama gerakan', usulan)?.trim()
    if (!nama || (ganti && nama === awal)) return
    if (nama.length > 256) return pesan('Nama gerakan maksimal 256 karakter.')
    if (!ganti && daftar.length >= 500) return pesan('Proyek sudah berisi 500 gerakan.')
    if (ada(nama)) return pesan('Nama gerakan sudah digunakan.')
    this.ubah(() => {
      if (ganti) this.gerak.nama = nama
      else {
        daftar.push({
          nama,
          bingkai: salin ? structuredClone(this.gerak.bingkai) : [this.kosong()],
        })
        this.nomor = daftar.length - 1
        this.skala = 1
        this.tandai([0])
      }
    }, false)
  }
  kosong() {
    return { sudut: [...robot.diam], durasi: 500, wajah: this.proyek.wajah[0]?.nama ?? '' }
  }

  tandai(daftar, indeks = daftar.at(-1)) {
    this.jeda()
    this.patokan = null
    this.pilihan = new Set(daftar)
    this.indeks = indeks
  }
  pilih(indeks, tambah = false, rentang = false) {
    const pilihan = new Set(this.pilihan)
    if (rentang) {
      const awal = this.patokan ?? this.indeks
      this.patokan = awal
      pilihan.clear()
      for (let i = Math.min(awal, indeks); i <= Math.max(awal, indeks); i++) pilihan.add(i)
    } else {
      this.patokan = null
      if (!tambah) pilihan.clear()
      if (pilihan.size > 1 && pilihan.delete(indeks)) indeks = [...pilihan].at(-1)
      else pilihan.add(indeks)
    }
    const acuan = this.patokan
    this.tandai(pilihan, indeks)
    this.patokan = acuan
    this.waktu = this.akhir(indeks)
    this.lukis()
  }
  salin() {
    this.salinan = structuredClone(this.urutan.map((i) => this.gerak.bingkai[i]))
    pesan(`${this.salinan.length} bingkai disalin`)
  }
  sisipkan(daftar, tempat = Math.max(...this.pilihan) + 1) {
    if (!daftar.length) return pesan('Salin bingkai terlebih dahulu.')
    if (daftar.length + this.gerak.bingkai.length > 10000)
      return pesan('Batas satu gerakan adalah 10.000 bingkai.')
    this.sunting(() => {
      this.gerak.bingkai.splice(tempat, 0, ...structuredClone(daftar))
      this.tandai(daftar.map((_, i) => i + tempat))
    })
  }
  pindah(celah) {
    this.sunting(() => {
      const asal = this.gerak.bingkai
      const terpilih = this.urutan.map((i) => asal[i])
      const tujuan = celah - this.urutan.filter((i) => i < celah).length
      const hasil = asal.filter((_, i) => !this.pilihan.has(i))
      hasil.splice(tujuan, 0, ...terpilih)
      this.gerak.bingkai = hasil
      this.tandai(terpilih.map((_, i) => i + tujuan))
    })
  }
  hapus() {
    this.sunting(() => {
      const hasil = this.gerak.bingkai.filter((_, i) => !this.pilihan.has(i))
      if (!hasil.length) hasil.push(this.kosong())
      this.gerak.bingkai = hasil
      this.tandai([Math.min(this.urutan[0], hasil.length - 1)])
    })
  }
  ubahPilihan(tindakan) {
    this.sunting(() => this.pilihan.forEach((i) => tindakan(this.gerak.bingkai[i])))
  }
  aturSudut(indeks, nilai, akhir = false) {
    if (this.terkunci) return
    this.jeda()
    this.sebelumSeret ??= this.rekam()
    const sudut = batasi(Math.round(nilai), ...robot.batas[indeks])
    this.pilihan.forEach((i) => {
      const daftar = this.gerak.bingkai[i].sudut
      daftar[indeks] = sudut
      if (this.cermin && indeks > 0) daftar[3 - indeks] = sudut
    })
    this.pilihSendi(indeks)
    this.tinjau(this.pose)
    if (akhir) {
      this.catat(this.sebelumSeret)
      this.sebelumSeret = null
    }
  }
}
