import { cari, aman, batasi, lambang, tombol, menu } from './elemen.js'
import { robot } from './robot.js'

export const perintahBingkai = [
  ['tambah', 'Plus', 'Tambah bingkai', 'Ctrl+Enter'],
  ['kosong', 'FilePlus2', 'Sisipkan pose awal'],
  ['duplikat', 'Layers', 'Gandakan', 'Ctrl+D'],
  [],
  ['potong', 'Scissors', 'Potong', 'Ctrl+X'],
  ['salin', 'Copy', 'Salin', 'Ctrl+C'],
  ['tempel', 'ClipboardPaste', 'Tempel', 'Ctrl+V'],
  [],
  ['semua', 'Check', 'Pilih semua', 'Ctrl+A'],
  ['hapus', 'Trash2', 'Hapus', 'Del'],
]
const detik = (ms) => (ms / 1000).toFixed(2).replace('.', ',')
const nomor = (i) => String(i + 1).padStart(2, '0')

export class Linimasa {
  constructor(studio) {
    this.studio = studio
    cari('#waktu').innerHTML = `
      <div class="kendali">
        <div class="bagian">
          <h2>${lambang('Clapperboard', 18)} Linimasa</h2>
          ${tombol('batal', 'Undo2', 'Urungkan (Ctrl+Z)')}
          ${tombol('ulangi', 'Redo2', 'Ulangi (Ctrl+Y)')}
        </div>
        <div class="bagian putar">
          ${tombol('sebelum', 'SkipBack', 'Sebelumnya (←)')}
          ${tombol('putar', 'Play', 'Putar atau jeda (Spasi)')}
          ${tombol('sesudah', 'SkipForward', 'Selanjutnya (→)')}
          ${tombol('berhenti', 'Square', 'Berhenti')}
          ${tombol('ulang', 'Repeat2', 'Putar berulang (L)')}
          <select id="laju" aria-label="Kecepatan">
            ${[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map((l) => `<option value="${l}" ${l === 1 ? 'selected' : ''}>${String(l).replace('.', ',')}×</option>`).join('')}
          </select>
          <output id="detik"></output>
        </div>
        <div class="bagian">
          ${tombol('kurva', 'ChartSpline', 'Kurva servo (T)')}
          ${tombol('kecil', 'ZoomOut', 'Perkecil (−)')}
          ${tombol('pas', 'Maximize', 'Sesuaikan (F)')}
          ${tombol('besar', 'ZoomIn', 'Perbesar (+)')}
          ${tombol('opsi', 'Ellipsis', 'Pilihan bingkai')}
          ${tombol('tambah', 'Plus', 'Tambah bingkai (Ctrl+Enter)', '<span>Bingkai</span>', 'utama')}
        </div>
      </div>
      <div class="garis">
        <div id="jalur"></div>
        <div id="gulir"><div id="pita"></div></div>
      </div>`
    this.gulir = cari('#gulir')
    this.pita = cari('#pita')
    this.pita.onpointerdown = (e) => this.mulaiSeret(e)
    this.pita.oncontextmenu = (e) => {
      e.preventDefault()
      const i = Number(e.target.closest('[data-urut]')?.dataset.urut)
      if (Number.isInteger(i) && !studio.pilihan.has(i)) studio.pilih(i)
      menu(this.pita, perintahBingkai, e.clientX, e.clientY)
    }
    this.gulir.addEventListener(
      'wheel',
      (e) => {
        if (!e.deltaY) return
        e.preventDefault()
        if (e.ctrlKey) this.perbesar(e.deltaY < 0 ? 1.25 : 0.8, e.clientX)
        else this.gulir.scrollLeft += e.deltaY
      },
      { passive: false },
    )
    new ResizeObserver(() => {
      if (studio.proyek && this.gulir.clientWidth) this.lukis()
    }).observe(this.gulir)
  }
  perbesar(faktor, x) {
    const titik = x ? x - this.gulir.getBoundingClientRect().left : this.gulir.clientWidth / 2
    const lama = this.piksel
    const waktu = (this.gulir.scrollLeft + titik) / lama
    this.studio.skala = faktor ? batasi(this.studio.skala * faktor, 1, 100) : 1
    this.lukis()
    this.gulir.scrollLeft = waktu * this.piksel - titik
  }
  lukis() {
    const s = this.studio
    const daftar = s.gerak.bingkai
    const lebar = Math.max(1, this.gulir.clientWidth - 10) * s.skala
    this.piksel = lebar / s.lama
    this.pita.style.width = lebar + 8 + 'px'
    const ruang = cari('#waktu')
    ruang.classList.toggle('rinci', !!s.kurva)
    for (const [aksi, aktif] of [
      ['kurva', s.kurva],
      ['ulang', s.putarUlang],
    ]) {
      ruang.querySelector(`[data-aksi="${aksi}"]`).classList.toggle('aktif', !!aktif)
    }
    for (const [aksi, mati] of [
      ['batal', !s.riwayat.length],
      ['ulangi', !s.ulangan.length],
      ['tambah', s.terkunci],
    ]) {
      ruang.querySelector(`[data-aksi="${aksi}"]`).disabled = mati
    }
    const ukuran = 70 / this.piksel
    const pangkat = 10 ** Math.floor(Math.log10(ukuran))
    const langkah = [1, 2, 5, 10].find((n) => n * pangkat >= ukuran) * pangkat
    let skala = ''
    for (let ms = 0; ms < s.lama; ms += langkah)
      skala += `<span style="left:${ms * this.piksel}px">${Number((ms / 1000).toFixed(4)).toLocaleString('id-ID')} s</span>`
    cari('#jalur').innerHTML = `
      <strong>${lambang('Activity')} Gerak</strong><strong>${lambang('Smile')} Wajah</strong>
      ${s.kurva ? robot.sendi.map((nama, i) => `<small class="sendi-${i}">${nama}</small>`).join('') : ''}`
    let akhir = 0
    const titik = robot.sendi.map((_, i) => ['0,' + (26 - daftar[0].sudut[i] / 8)])
    let ekspresi = ''
    const potongan = daftar
      .map((b, i) => {
        const panjang = b.durasi * this.piksel
        akhir += panjang
        ekspresi = b.wajah || ekspresi
        b.sudut.forEach((sudut, j) => titik[j].push(`${akhir},${26 - sudut / 8}`))
        return `<div data-urut="${i}" style="width:${panjang}px" class="potongan ${s.pilihan.has(i) ? 'dipilih' : ''} ${panjang < 86 ? 'sempit' : ''}" title="Bingkai ${i + 1} · ${b.durasi} ms · ${aman(ekspresi)}">
        <div class="balok"><b>${nomor(i)}</b><small>${b.durasi} ms</small>
          <div class="batang">${b.sudut.map((a, j) => `<i class="sendi-${j}" style="height:${4 + a / 8}px"></i>`).join('')}</div>
          <div class="tepi"></div>
        </div>
        <div class="ekspresi">${aman(ekspresi || '—')}</div>
      </div>`
      })
      .join('')
    this.pita.innerHTML = `
      <div class="penggaris" style="--jarak:${(langkah * this.piksel) / 5}px">${skala}</div>
      <div class="deret">${potongan}</div>
      ${s.kurva ? titik.map((daftar, i) => `<svg class="jejak sendi-${i}" width="${lebar}" height="30"><polyline points="${daftar.join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`).join('') : ''}
      <div id="penanda"></div><div id="tujuan" hidden></div>`
    this.jam()
  }
  jam(ikuti = false) {
    const s = this.studio
    const x = s.waktu * this.piksel
    cari('#penanda').style.left = x + 'px'
    cari('#detik').innerHTML = `${detik(s.waktu)} <span>/ ${detik(s.lama)} s</span>`
    if (
      ikuti &&
      (x < this.gulir.scrollLeft || x > this.gulir.scrollLeft + this.gulir.clientWidth - 6)
    )
      this.gulir.scrollLeft = Math.max(0, x - this.gulir.clientWidth / 2)
  }

  mulaiSeret(e) {
    const s = this.studio
    const bidang = this.pita
    const balok = e.target.closest('[data-urut]')
    const indeks = Number(balok?.dataset.urut)
    const x = e.clientX
    const posisi = (u) => u.clientX - bidang.getBoundingClientRect().left
    const gulir = this.gulir.scrollLeft
    let gerak, lepas
    if (e.button === 1) {
      e.preventDefault()
      gerak = (u) => (this.gulir.scrollLeft = gulir + x - u.clientX)
    } else if (e.button !== 0) return
    else if (!balok) {
      s.jeda()
      gerak = (u) => s.cariWaktu(batasi(posisi(u) / this.piksel, 0, s.lama))
      gerak(e)
    } else if (e.target.closest('.tepi') && !s.terkunci) {
      if (!s.pilihan.has(indeks)) s.pilih(indeks)
      s.jeda()
      const awal = s.rekam()
      const skala = this.piksel
      gerak = (u) => {
        const langkah = u.shiftKey ? 1 : 10
        for (const i of s.pilihan) {
          const asal = awal.proyek.gerakan[s.nomor].bingkai[i].durasi
          s.gerak.bingkai[i].durasi = batasi(
            Math.round((asal + (u.clientX - x) / skala) / langkah) * langkah,
            1,
            60000,
          )
        }
        s.waktu = s.akhir(s.indeks)
        this.lukis()
        cari('#durasi').value = s.pose.durasi
      }
      lepas = (u) => {
        if (u.type !== 'pointercancel') return s.catat(awal)
        s.gerak.bingkai = awal.proyek.gerakan[s.nomor].bingkai
        s.waktu = s.akhir(s.indeks)
        s.lukis()
      }
    } else {
      let celah
      gerak = (u) => {
        if (s.terkunci || Math.abs(u.clientX - x) < 5) return
        if (!s.pilihan.has(indeks)) s.pilih(indeks)
        const p = posisi(u)
        celah = 0
        let awal = 0
        for (const b of s.gerak.bingkai) {
          const lebar = b.durasi * this.piksel
          if (p < awal + lebar / 2) break
          awal += lebar
          celah++
        }
        cari('#tujuan').hidden = false
        cari('#tujuan').style.left = awal + 'px'
      }
      lepas = (u) => {
        if (u.type === 'pointercancel') return this.lukis()
        if (celah != null) s.pindah(celah)
        else s.pilih(indeks, e.ctrlKey || e.metaKey, e.shiftKey)
      }
    }
    bidang.setPointerCapture(e.pointerId)
    bidang.onpointermove = gerak
    bidang.onpointerup = bidang.onpointercancel = (u) => {
      bidang.onpointermove = bidang.onpointerup = bidang.onpointercancel = null
      lepas?.(u)
    }
  }
}
