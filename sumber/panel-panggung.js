import * as T from 'three'
import {
  createElement,
  Axis3d,
  Orbit,
  Plus,
  Minus,
  Scan,
  Maximize,
  Palette,
  Activity,
  Hand,
  RotateCcw,
  Camera,
} from 'lucide'
import { robot } from './robot.js'
import './panggung.css'

export class PanelPanggung {
  constructor(panggung) {
    this.panggung = panggung
    const rumah = panggung.elemen
    const tombol = (ikon, judul, aksi, teks = '') => {
      const unsur = document.createElement('button')
      unsur.type = 'button'
      unsur.title = judul
      unsur.setAttribute('aria-label', judul)
      unsur.append(
        createElement(ikon, { width: 17, height: 17, 'stroke-width': 1.8 }),
        teks,
      )
      unsur.onclick = aksi
      return unsur
    }
    const panel = (kelas, ...anak) => {
      const wadah = document.createElement('div')
      wadah.className = kelas
      wadah.append(...anak)
      rumah.append(wadah)
      return wadah
    }
    panel(
      'nama-model',
      createElement(Axis3d, { width: 19, height: 19 }),
      robot.nama,
    )
    this.simulasi = tombol(
      Activity,
      'Simulasi fisika',
      () => panggung.simulasikan(),
      'Simulasi',
    )
    this.dorong = tombol(Hand, 'Beri dorongan pada robot', () =>
      panggung.fisika?.dorong(),
    )
    this.tegak = tombol(RotateCcw, 'Tegakkan kembali robot', () =>
      panggung.tegakkan(),
    )
    this.tandai(false)
    panel('alat-model simulasi-model', this.simulasi, this.dorong, this.tegak)
    this.tampilan = tombol(
      Palette,
      'Tampilan robot',
      () => (this.pilihan.hidden = !this.pilihan.hidden),
    )
    panel(
      'alat-model kamera-model',
      tombol(Scan, 'Atur ulang kamera', () => panggung.ulangKamera()),
      tombol(Plus, 'Perbesar', () => panggung.zoom(0.84)),
      tombol(Minus, 'Perkecil', () => panggung.zoom(1.19)),
      this.tampilan,
      tombol(Camera, 'Simpan gambar PNG', () => panggung.simpanGambar()),
      tombol(Maximize, 'Layar penuh', () => panggung.layarPenuh()),
    )
    this.pilihan = panel('pilihan-model')
    this.pilihan.hidden = true
    this.pilihan.innerHTML = `
      <strong>Tampilan robot</strong>
      <label>Selubung<select name="selubung">
        <option value="utuh">Utuh</option><option value="tembus">Transparan</option>
        <option value="terbuka">Terbuka</option><option value="rangka">Kawat</option>
      </select></label>
      <label>Warna aksen<input type="color" name="aksen"></label>
      <label><input type="checkbox" name="tas">Tas belakang</label>
      <label><input type="checkbox" name="tutup">Penutup kepala</label>
      <label><input type="checkbox" name="kisi">Kisi lantai</label>
      <label><input type="checkbox" name="busur">Busur sudut</label>`
    this.pilihan.append(
      tombol(RotateCcw, 'Pulihkan tampilan', () => this.ubah({}), 'Pulihkan'),
    )
    this.pilihan.onchange = ({ target }) =>
      this.ubah({
        ...this.nilai,
        [target.name]:
          target.type === 'checkbox' ? target.checked : target.value,
      })
    this.pilihan.onkeydown = ({ key }) => {
      if (key === 'Escape') this.pilihan.hidden = true
    }
    panel(
      'petunjuk-model',
      createElement(Orbit, { width: 15, height: 15 }),
      'Seret untuk memutar · Gulir untuk memperbesar',
    )
    this.penunjuk = panel('sudut-model')
    this.penunjuk.hidden = true
    this.busur = document.createElement('canvas')
    this.busur.className = 'busur-model'
    this.busur.width = this.busur.height = 300
    rumah.append(this.busur)
  }

  tandai(aktif) {
    this.simulasi.setAttribute('aria-pressed', String(aktif))
    this.dorong.hidden = this.tegak.hidden = !aktif
  }

  ubah(nilai) {
    const studio = this.panggung.studio
    studio.ubah(() => { studio.proyek.pengaturan.tampilan = nilai }, false)
    this.panggung.tampilkan()
  }

  isi(nilai) {
    this.nilai = nilai
    for (const masukan of this.pilihan.querySelectorAll('[name]')) {
      masukan[masukan.type === 'checkbox' ? 'checked' : 'value'] =
        nilai[masukan.name]
    }
  }

  ukur(i, sudut) {
    const { model, sendi, kamera, elemen, seret, arahan } = this.panggung
    const terlihat = i >= 0 && (seret || arahan >= 0 || this.nilai.busur)
    this.busur.hidden = this.penunjuk.hidden = !terlihat
    if (!terlihat) return
    model.updateMatrixWorld()
    const titik = sendi[i].getWorldPosition(new T.Vector3()).project(kamera)
    const x = ((1 + titik.x) * elemen.clientWidth) / 2
    const y = ((1 - titik.y) * elemen.clientHeight) / 2
    this.busur.style.left = x + 'px'
    this.busur.style.top = y + 'px'
    this.penunjuk.style.left =
      Math.max(65, Math.min(elemen.clientWidth - 65, x)) + 'px'
    this.penunjuk.style.top = (y < 100 ? y + 24 : y - 92) + 'px'
    this.penunjuk.textContent = robot.sendi[i] + ' · ' + Math.round(sudut) + '°'
    const kuas = this.busur.getContext('2d')
    kuas.clearRect(0, 0, 300, 300)
    const awal = Math.PI
    const [bawah, atas] = robot.batas[i]
    const akhir =
      awal +
      Math.PI * Math.min(1, Math.max(0, (sudut - bawah) / (atas - bawah)))
    kuas.lineCap = 'round'
    for (const [sampai, warna, lebar] of [
      [2 * awal, 'white', 13],
      [2 * awal, '#40596f', 8],
      [akhir, '#00cbaf', 8],
    ]) {
      kuas.beginPath()
      kuas.arc(150, 150, 112, awal, sampai)
      kuas.strokeStyle = warna
      kuas.lineWidth = lebar
      kuas.stroke()
    }
    kuas.beginPath()
    kuas.arc(
      150 + 112 * Math.cos(akhir),
      150 + 112 * Math.sin(akhir),
      10,
      0,
      2 * awal,
    )
    kuas.fillStyle = 'white'
    kuas.fill()
    kuas.strokeStyle = '#067c70'
    kuas.lineWidth = 5
    kuas.stroke()
  }
}
