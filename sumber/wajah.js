import { Pelukis, tampilkan } from './pelukis.js'
import { Bidang } from './piksel.js'
import { Panggung } from './panggung.js'
import { bacaTajuk, buatTajuk, namaSah } from './tajuk.js'
import { tampilan, alat, miniatur, putar } from './alat-wajah.js'
import { aman, batasi } from './elemen.js'
import './wajah.css'
export { wajahAwal } from './ekspresi.js'
export { buatTajuk }

function unduh(nama, isi) {
  const berkas = document.createElement('a')
  berkas.download = nama
  berkas.href = URL.createObjectURL(isi)
  berkas.click()
  setTimeout(() => URL.revokeObjectURL(berkas.href), 5000)
}

export class RuangWajah {
  indeks = 0
  skala = 100
  kategori = 'Semua'
  berjalan = true
  cari = (pola) => this.elemen.querySelector(pola)
  tombol = (nama) => this.cari('[data-w="' + nama + '"]')
  get daftar() {
    return this.tajuk?.wajah ?? this.studio.proyek.wajah
  }
  get aktif() {
    return this.daftar.find((w) => w.nama === this.nama) ?? this.daftar[0]
  }

  constructor(elemen, studio) {
    this.elemen = elemen
    this.studio = studio
    elemen.innerHTML = tampilan()
    this.pelukis = new Pelukis(
      this.cari('.kanvas-w canvas'),
      this.cari('.kanvas-w i'),
      (data) => this.pratinjau(data),
      () => {
        this.kotor()
        this.gambarBingkai()
        this.pustaka()
      },
    )
    elemen.addEventListener('click', (e) => {
      const tombol = e.target.closest('button')
      if (!tombol) return
      const { w, pilih, indeks, kategori } = tombol.dataset
      if (w)
        this.aksi(w).catch((galat) => {
          if (galat.name !== 'AbortError') studio.pesan(galat.message)
        })
      if (pilih !== undefined) this.pilih(pilih)
      if (indeks !== undefined) {
        this.indeks = Number(indeks)
        this.perbarui()
      }
      if (kategori !== undefined) {
        this.kategori = kategori
        this.pustaka()
      }
    })
    this.cari('.telusuri').oninput = () => this.pustaka()
    this.cari('.kecepatan').onchange = (e) => {
      this.aktif.fps = batasi(Math.round(+e.target.value), 1, 30)
      e.target.value = this.aktif.fps
      this.kotor()
    }
    this.cari('.kuas-w').oninput = (e) => {
      this.pelukis.ukuran = +e.target.value
      this.cari('.satuan').textContent = e.target.value + ' px'
    }
    this.cari('.masukan-gambar').onchange = (e) => {
      this.impor(e.target.files[0])
      e.target.value = ''
    }
    this.cari('.masukan-h').onchange = (e) => {
      this.buka(e.target.files[0])
      e.target.value = ''
    }
    window.addEventListener('beforeunload', (e) => {
      if (this.tajuk?.diubah) {
        e.preventDefault()
        e.returnValue = true
      }
    })
    document.addEventListener('paste', (e) => {
      if (
        elemen.hidden ||
        e.target.matches('input,textarea') ||
        document.querySelector('dialog[open]')
      )
        return
      const gambar = Array.from(e.clipboardData.files).find((item) =>
        item.type.startsWith('image/'),
      )
      if (gambar) {
        e.preventDefault()
        this.impor(gambar)
      } else this.pelukis.aksi('tempel')
    })
    document.addEventListener('keydown', (e) => {
      if (
        elemen.hidden ||
        e.target.matches('input,textarea,select') ||
        document.querySelector('dialog[open]')
      )
        return
      const aksi =
        e.ctrlKey || e.metaKey
          ? {
              z: e.shiftKey ? 'ulang' : 'batal',
              y: 'ulang',
              x: 'potong',
              c: 'salin',
              v: 'tempel',
            }[e.key.toLowerCase()]
          : { Delete: 'hapus', Escape: 'batalGores', ' ': 'putar' }[e.key]
      if (aksi === 'tempel' && !this.pelukis.salinan) return
      if (aksi === 'putar' && e.target.matches('button')) e.target.blur()
      if (aksi) {
        e.preventDefault()
        this.aksi(aksi)
      }
    })
    setInterval(() => {
      if (elemen.hidden || !this.aktif || this.pelukis.awal) return
      const urut = (w) =>
        Math.floor((performance.now() * w.fps) / 1000) % w.bingkai.length
      if (this.berjalan && this.lalu !== urut(this.aktif)) {
        this.lalu = urut(this.aktif)
        this.pratinjau(this.aktif.bingkai[this.lalu])
      }
      const kartu = this.cari('.daftar-w button:hover')
      if (kartu) {
        const wajah = this.daftar.find((w) => w.nama === kartu.dataset.pilih)
        if (wajah) tampilkan(kartu.firstChild, wajah.bingkai[urut(wajah)])
      }
    }, 30)
  }

  pratinjau(data) {
    tampilkan(this.cari('.contoh canvas'), data)
    this.panggung?.perbarui(
      { sudut: [90, 10, 10] },
      { ...this.aktif, bingkai: [data] },
    )
  }

  pilih(nama) {
    this.nama = nama
    this.indeks = 0
    this.perbarui()
  }
  perbarui() {
    const p = this.pelukis
    this.panggung ??= new Panggung(this.cari('.tubuh-w'), this.studio, true)
    if (!this.daftar.length)
      this.daftar.push({
        nama: 'Netral',
        kategori: 'Karya',
        bingkai: [Array(8192).fill(0)],
        fps: 6,
      })
    const w = this.aktif
    this.nama = w.nama
    this.indeks = Math.min(this.indeks, w.bingkai.length - 1)
    this.cari('.judul-w strong').textContent =
      (this.tajuk
        ? (this.tajuk.diubah ? '● ' : '') + this.tajuk.nama + ' / '
        : '') + w.nama
    this.tombol('tutup').hidden = !this.tajuk
    this.cari('.kecepatan').value = w.fps
    this.cari('.putar-w').innerHTML = putar(this.berjalan)
    this.tombol('pasang').disabled = this.studio.terkunci && !this.tajuk
    this.tombol('pasang').lastChild.textContent = this.tajuk
      ? 'Salin ke proyek'
      : 'Terapkan ke pose'
    this.tombol('kiri').disabled = this.indeks === 0
    this.tombol('hilang').disabled = w.bingkai.length === 1
    this.tombol('kanan').disabled = this.indeks === w.bingkai.length - 1
    this.tombol('tambah').disabled = this.tombol('duplikat').disabled =
      w.bingkai.length >= 6
    this.tombol('buang').disabled = this.daftar.length === 1
    this.cari('.ukuran-w output').textContent = this.skala + '%'
    this.tombol(p.alat).classList.add('dipilih')
    this.pustaka()
    this.gambarBingkai()
    p.muat(
      w.bingkai[this.indeks],
      this.bayang ? w.bingkai.at(this.indeks - 1) : null,
    )
  }

  pustaka() {
    const daftar = this.daftar
    const kategori = ['Semua', ...new Set(daftar.map((w) => w.kategori))]
    if (!kategori.includes(this.kategori)) this.kategori = 'Semua'
    this.cari('.jumlah').textContent = daftar.length
    this.cari('.kategori').innerHTML = kategori
      .map(
        (k) =>
          '<button class="' +
          (this.kategori === k ? 'dipilih' : '') +
          '" data-kategori="' +
          aman(k) +
          '">' +
          aman(k) +
          '</button>',
      )
      .join('')
    const cari = this.cari('.telusuri').value.toLowerCase()
    const hasil = daftar.filter(
      (w) =>
        (this.kategori === 'Semua' || this.kategori === w.kategori) &&
        w.nama.toLowerCase().includes(cari),
    )
    const kotak = this.cari('.daftar-w')
    kotak.innerHTML =
      hasil
        .map(
          (w) =>
            '<button data-pilih="' +
            aman(w.nama) +
            '" class="' +
            (this.nama === w.nama ? 'dipilih' : '') +
            '">' +
            miniatur +
            '<span>' +
            aman(w.nama) +
            '</span></button>',
        )
        .join('') || '<p>Ekspresi tidak ditemukan.</p>'
    kotak.querySelectorAll('canvas').forEach((kanvas, i) => {
      const diam = () => tampilkan(kanvas, hasil[i].bingkai[0])
      diam()
      kanvas.parentElement.onpointerleave = diam
    })
  }
  gambarBingkai() {
    const daftar = this.aktif.bingkai
    this.cari('.nomor').textContent = this.indeks + 1 + ' / ' + daftar.length
    const kotak = this.cari('.bingkai-w')
    kotak.innerHTML = daftar
      .map(
        (_, i) =>
          '<button class="' +
          (this.indeks === i ? 'dipilih' : '') +
          '" data-indeks="' +
          i +
          '">' +
          miniatur +
          (i + 1) +
          '</button>',
      )
      .join('')
    kotak
      .querySelectorAll('canvas')
      .forEach((kanvas, i) => tampilkan(kanvas, daftar[i]))
  }
  kotor() {
    if (this.tajuk) {
      this.tajuk.diubah = true
      this.cari('.judul-w strong').textContent =
        '● ' + this.tajuk.nama + ' / ' + this.nama
    } else this.studio.lukis()
  }
  namaBaru(saran, lama) {
    const nama = prompt(
      'Nama wajah (huruf Latin, angka, garis bawah)',
      saran,
    )?.trim()
    if (!nama || nama === lama) return
    if (!namaSah(nama) || this.daftar.some((w) => w.nama === nama))
      return this.studio.pesan(
        'Gunakan nama unik yang sah dalam C. Akhiran _1 hingga _5 khusus animasi.',
      )
    return nama
  }

  async aksi(aksi) {
    const p = this.pelukis,
      w = this.aktif,
      daftar = this.daftar
    const bingkai = w.bingkai
    const i = this.indeks
    if (aksi in alat) {
      this.tombol(p.alat).classList.remove('dipilih')
      this.tombol(aksi).classList.add('dipilih')
      p.alat = aksi
      return
    }
    if (aksi === 'batalGores') {
      p.area = null
      return p.batal()
    }
    if (aksi === 'putar') {
      this.berjalan = !this.berjalan
      return this.perbarui()
    }
    if (aksi === 'bayang') {
      this.bayang = this.tombol(aksi).classList.toggle('dipilih')
      return this.perbarui()
    }
    if (aksi === 'simetri') {
      p.simetris = this.tombol(aksi).classList.toggle('dipilih')
      return
    }
    if (aksi === 'kisi') {
      this.cari('.kanvas-w').classList.toggle(
        'kisi',
        this.tombol(aksi).classList.toggle('dipilih'),
      )
      return
    }
    if (aksi === 'kecil' || aksi === 'besar') {
      this.skala = batasi(this.skala + (aksi === 'besar' ? 25 : -25), 50, 400)
      this.cari('.kanvas-w').style.setProperty('--skala-w', this.skala / 100)
      this.cari('.ukuran-w output').textContent = this.skala + '%'
      return
    }
    if (['baru', 'ganda', 'nama', 'buang'].includes(aksi)) {
      if (['baru', 'ganda'].includes(aksi) && daftar.length >= 512)
        return this.studio.pesan('Pustaka sudah mencapai 512 wajah.')
      const nama =
        aksi === 'buang'
          ? null
          : this.namaBaru(
              aksi === 'baru'
                ? 'Ekspresi'
                : w.nama + (aksi === 'ganda' ? '_salinan' : ''),
              w.nama,
            )
      if (aksi === 'buang') {
        if (daftar.length === 1 || !confirm('Hapus wajah ' + w.nama + '?'))
          return
        daftar.splice(daftar.indexOf(w), 1)
      } else if (!nama) return
      else if (aksi === 'nama') w.nama = nama
      else
        daftar.unshift({
          nama,
          kategori: this.tajuk ? 'Tajuk' : 'Karya',
          fps: w.fps,
          bingkai:
            aksi === 'baru' ? [Array(8192).fill(0)] : structuredClone(bingkai),
        })
      if (!this.tajuk && ['buang', 'nama'].includes(aksi)) {
        for (const gerak of this.studio.proyek.gerakan)
          for (const pose of gerak.bingkai)
            if (pose.wajah === this.nama) pose.wajah = nama ?? daftar[0].nama
      }
      this.nama = nama ?? daftar[0].nama
      this.indeks = 0
      this.kategori = 'Semua'
      this.cari('.telusuri').value = ''
    } else if (
      ['tambah', 'duplikat', 'hilang', 'kiri', 'kanan'].includes(aksi)
    ) {
      if (aksi === 'hilang') bingkai.splice(i, 1)
      else if (['tambah', 'duplikat'].includes(aksi)) {
        bingkai.splice(
          i + 1,
          0,
          aksi === 'tambah' ? Array(8192).fill(0) : bingkai[i].slice(),
        )
        this.indeks++
      } else {
        const j = i + (aksi === 'kiri' ? -1 : 1)
        bingkai.splice(j, 0, ...bingkai.splice(i, 1))
        this.indeks = j
      }
      delete w.urutan
    } else if (aksi === 'pasang') {
      if (this.tajuk) {
        if (this.studio.proyek.wajah.length >= 512)
          return this.studio.pesan('Pustaka proyek sudah mencapai 512 wajah.')
        if (this.studio.proyek.wajah.some((item) => item.nama === w.nama))
          return this.studio.pesan(
            'Nama sudah ada di proyek. Ubah nama dahulu.',
          )
        this.studio.ubah(() =>
          this.studio.proyek.wajah.push({
            nama: w.nama,
            kategori: 'Karya',
            fps: w.fps,
            bingkai: structuredClone(w.bingkai),
          }),
        )
        return this.studio.pesan('Wajah disalin ke proyek.')
      }
      if (!this.studio.terkunci)
        this.studio.ubah(() => (this.studio.pose.wajah = w.nama), false)
      return this.studio.tampilkanGerak()
    } else if (aksi === 'impor') return this.cari('.masukan-gambar').click()
    else if (aksi === 'terima' || aksi === 'batal-impor') {
      if (aksi === 'terima') {
        p.bidang = this.hasil
        p.selesai()
      }
      return this.cari('.impor-w').close()
    } else if (aksi === 'png')
      return p.kanvas.toBlob((isi) => unduh(w.nama + '.png', isi))
    else if (aksi === 'ekspor')
      return unduh(w.nama + '.h', new Blob([buatTajuk([w])]))
    else if (aksi === 'simpan') return this.simpan()
    else if (aksi === 'buka') {
      if (!this.bolehTutup()) return
      if (!window.showOpenFilePicker) return this.cari('.masukan-h').click()
      const [tujuan] = await showOpenFilePicker({
        types: [{ description: 'Tajuk C', accept: { 'text/plain': ['.h'] } }],
      })
      return this.buka(await tujuan.getFile(), tujuan)
    } else if (aksi === 'tutup') {
      if (!this.bolehTutup()) return
      this.tajuk = null
      return this.pilih(this.studio.pose.wajah)
    } else return p.aksi(aksi)
    this.kotor()
    this.perbarui()
  }

  bolehTutup() {
    return (
      !this.tajuk?.diubah ||
      confirm('Abaikan perubahan pada tajuk yang belum disimpan?')
    )
  }
  async buka(berkas, tujuan) {
    if (!berkas) return
    try {
      if (berkas.size > 32 * 1024 * 1024) throw Error('Tajuk melebihi 32 MB.')
      const sumber = await berkas.text()
      const wajah = bacaTajuk(sumber)
      this.tajuk = { nama: berkas.name, sumber, wajah, tujuan }
      this.cari('.telusuri').value = ''
      this.kategori = 'Semua'
      this.pilih(wajah[0].nama)
    } catch (galat) {
      this.studio.pesan(galat.message)
    }
  }
  async simpan() {
    const dokumen = this.tajuk
    const isi = buatTajuk(this.daftar, dokumen?.sumber)
    const tujuan = dokumen?.tujuan
    if (
      tujuan &&
      confirm('Timpa ' + tujuan.name + '? Pilih Batal untuk mengunduh salinan.')
    ) {
      if ((await (await tujuan.getFile()).text()) !== dokumen.sumber)
        throw Error('Berkas berubah di luar aplikasi. Simpan salinan.')
      const aliran = await tujuan.createWritable()
      await aliran.write(isi)
      await aliran.close()
      dokumen.sumber = isi
    } else unduh(dokumen?.nama ?? 'wajah.h', new Blob([isi]))
    if (dokumen) dokumen.diubah = false
    this.perbarui()
  }
  async impor(berkas) {
    if (!berkas) return
    try {
      const gambar = await createImageBitmap(berkas)
      const kanvas = document.createElement('canvas')
      kanvas.width = 128
      kanvas.height = 64
      const pena = kanvas.getContext('2d')
      const skala = Math.min(128 / gambar.width, 64 / gambar.height)
      const x = gambar.width * skala,
        y = gambar.height * skala
      pena.drawImage(gambar, 64 - x / 2, 32 - y / 2, x, y)
      gambar.close()
      const dialog = this.cari('.impor-w')
      dialog.oninput = () => {
        this.hasil = Bidang.dariGambar(
          pena,
          +dialog.querySelector('[type=range]').value,
          dialog.querySelector('[type=checkbox]').checked,
        )
        tampilkan(dialog.querySelector('canvas'), this.hasil.data)
      }
      dialog.oninput()
      dialog.showModal()
    } catch {
      this.studio.pesan('Gambar tidak dapat dibaca.')
    }
  }
}
