import { cari, aman, lambang, tombol, batasi } from './elemen.js'
import { bawaan } from './gerakan.js'
import { kanal } from './sketsa.js'
import { robot } from './robot.js'

const gambarGerak = (nama) => {
  const daftar = [
    [/lambai/i, 'Hand'],
    [/salam|hormat/i, 'HandMetal'],
    [/tari|menari|dansa/i, 'Music2'],
    [/angkat/i, 'ChevronsUp'],
    [/turun/i, 'ChevronsDown'],
    [/kanan/i, 'MoveLeft'],
    [/kiri/i, 'MoveRight'],
    [/reset|awal/i, 'RotateCcw'],
    [/depan/i, 'ScanFace'],
  ]
  return daftar.find(([pola]) => pola.test(nama))?.[1] || 'Activity'
}

export class Panel {
  constructor(studio) {
    this.studio = studio
    cari('#bilah').innerHTML = `
      <div class="merek">
        <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true" fill="currentColor">
          <rect x="3" y="7" width="26" height="22" rx="7"/>
          <rect x="0" y="14" width="32" height="8" rx="2"/>
          <rect x="15" y="3" width="2" height="6"/><circle cx="16" cy="3.5" r="2.5"/>
          <rect x="6" y="12" width="20" height="11" rx="4" fill="#112230"/>
          <path d="M12 16v3m8-3v3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        </svg>
        Robot Studio
      </div>
      <div class="kelompok-berkas">
        ${tombol('berkas', 'FolderOpen', 'Berkas proyek', '<span id="nama-proyek"></span>' + lambang('ChevronDown', 14))}
      </div>
      <nav>
        ${tombol('gerak', 'Activity', 'Sunting gerak', 'Gerak', 'aktif')}
        ${tombol('wajah', 'Smile', 'Sunting wajah', 'Wajah')}
      </nav>
      <div class="kanan-atas">
        ${tombol('bantuan', 'CircleHelp', 'Pusat bantuan (F1)')}
        ${tombol('simpan', 'Save', 'Simpan proyek (Ctrl+S)', '<span>Simpan</span>')}
        ${tombol('ekspor', 'Download', 'Ekspor gerakan (Ctrl+E)', '<span>Ekspor</span>', 'utama')}
      </div>`
    cari('#pustaka').innerHTML = `
      <div class="atas">
        <h2>${lambang('Layers', 18)} Pustaka gerak</h2>
        ${tombol('buat', 'Plus', 'Buat gerakan', '', 'segar')}
      </div>
      <label class="cari">${lambang('Search', 16)}<input type="search" id="filter" placeholder="Cari gerakan…" aria-label="Cari gerakan"></label>
      <div id="daftar-gerak"></div>
      <div class="alat-gerak">
        ${tombol('gandakan', 'Copy', 'Gandakan untuk disunting', 'Gandakan')}
        ${tombol('gantiNama', 'Pencil', 'Ganti nama')}
        ${tombol('hapusGerak', 'Trash2', 'Hapus gerakan')}
      </div>`
    cari('#filter').oninput = () => this.daftar()
    cari('#pose').innerHTML = `
      <div class="atas">
        <h2>${lambang('SlidersHorizontal', 18)} Atur pose</h2>
        <small id="nomor"></small>
      </div>
      <div id="pengaturan">
        <button id="buka-kunci" data-aksi="gandakan">${lambang('LockKeyhole', 14)} Gandakan untuk menyunting</button>
        <div class="aksi-pose">
          ${tombol('awal', 'RotateCcw', 'Kembali ke posisi awal', 'Awal')}
          ${tombol('angkat', 'ChevronsUp', 'Angkat kedua tangan', 'Angkat')}
          ${tombol('salinPose', 'Copy', 'Salin pose')}
          ${tombol('tempelPose', 'ClipboardPaste', 'Tempel pose')}
        </div>
        ${robot.sendi
          .map(
            (nama, i) => `
          <div class="kendali-sendi sendi-${i}">
            <label for="sudut-${i}">${aman(nama)}</label>
            <div><input id="sudut-${i}" type="number" min="${robot.batas[i][0]}" max="${robot.batas[i][1]}" aria-label="Sudut ${aman(nama)}"/>°</div>
            <input aria-label="${aman(nama)}" id="geser-${i}" type="range" min="${robot.batas[i][0]}" max="${robot.batas[i][1]}">
          </div>`,
          )
          .join('')}
        <label class="cermin">${lambang('FlipHorizontal2')} Cermin tangan<input id="cermin" type="checkbox"></label>
        <div class="rincian">
          <label for="durasi">${lambang('Timer')} Durasi</label>
          <div><input id="durasi" type="number" min="1" max="60000"> ms</div>
          <label for="ekspresi">${lambang('Smile')} Wajah</label>
          <div><select id="ekspresi"></select>${tombol('lukis', 'Pencil', 'Sunting wajah')}</div>
          <label for="modus">${lambang('Repeat2')} Animasi</label>
          <select id="modus">
            <option value="ulang">Berulang</option>
            <option value="sekali">Sekali</option>
            <option value="balik">Bolak-balik</option>
          </select>
        </div>
        <details id="kaki">
          <summary>Delapan servo</summary>
          <p>Sudut khusus ekspor .ino. Model Mr Great tetap menggunakan tiga servo.</p>
          <div>${kanal.map((nama, i) => `<label>${nama}<input type="number" aria-label="Sudut ${nama}" min="0" max="180" data-kaki="${i}">°</label>`).join('')}</div>
          <button type="button">Netralkan pilihan</button>
        </details>
      </div>`
    robot.sendi.forEach((_, i) => {
      const geser = cari('#geser-' + i)
      const angka = cari('#sudut-' + i)
      angka.onfocus = geser.onfocus = () => studio.pilihSendi(i)
      geser.oninput = () => studio.aturSudut(i, +geser.value)
      geser.onchange = () => studio.aturSudut(i, +geser.value, true)
      angka.onchange = () => studio.aturSudut(i, +angka.value, true)
    })
    cari('#kaki').ontoggle = (e) => {
      if (e.target.open) e.target.scrollIntoView({ block: 'nearest' })
    }
    cari('#kaki button').onclick = () =>
      studio.ubahPilihan((b) => (b.kaki = Array(8).fill(90)))
    cari('#kaki').onchange = (e) => {
      const masukan = e.target
      const i = Number(masukan.dataset.kaki)
      const nilai =
        masukan.value === '' ? 90 : batasi(Math.round(+masukan.value), 0, 180)
      studio.ubahPilihan((b) => {
        b.kaki ??= Array(8).fill(90)
        b.kaki[i] = nilai
      })
    }
    cari('#cermin').onchange = (e) => (studio.cermin = e.target.checked)
    cari('#durasi').onchange = (e) =>
      studio.ubahPilihan(
        (b) => (b.durasi = batasi(Math.round(+e.target.value), 1, 60000)),
      )
    cari('#ekspresi').onchange = (e) =>
      studio.ubahPilihan((b) => (b.wajah = e.target.value))
    cari('#modus').onchange = (e) =>
      studio.ubahPilihan((b) => (b.modus = e.target.value))
  }

  daftar() {
    const s = this.studio
    const kunci = cari('#filter').value.toLowerCase()
    const bagian = (nama, daftar, tetap) => {
      let jumlah = 0
      const baris = daftar
        .map((g, i) => {
          if (!g.nama.toLowerCase().includes(kunci)) return ''
          jumlah++
          const nomor = tetap ? -i - 1 : i
          return `<button data-aksi="pilihGerak" data-gerakan="${nomor}" class="${nomor === s.nomor ? 'aktif' : ''}" title="${aman(g.nama)}">
          ${lambang(gambarGerak(g.nama), 16)}<span>${aman(g.nama)}</span>
          <small>${(g.bingkai.reduce((n, b) => n + b.durasi, 0) / 1000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} s</small>
        </button>`
        })
        .join('')
      return !jumlah
        ? ''
        : `<h3>${nama} <span>${jumlah}</span>${tetap ? lambang('LockKeyhole', 13) : ''}</h3>${baris}`
    }
    cari('#daftar-gerak').innerHTML =
      bagian('Proyek saya', s.proyek.gerakan, false) +
        bagian('Bawaan', bawaan, true) || '<p>Gerakan tidak ditemukan.</p>'
    for (const aksi of ['hapusGerak', 'gantiNama'])
      cari(`[data-aksi="${aksi}"]`).disabled = s.terkunci
  }

  perbarui() {
    const s = this.studio
    cari('#nama-proyek').textContent = s.proyek.nama
    document.title = s.proyek.nama + ' · Robot Studio'
    this.daftar()
    cari('#nomor').textContent =
      s.pilihan.size > 1
        ? s.pilihan.size + ' dipilih'
        : 'Bingkai ' + String(s.indeks + 1).padStart(2, '0')
    cari('#buka-kunci').hidden = !s.terkunci
    cari('#pose')
      .querySelectorAll(
        'input, select, .aksi-pose button:not([data-aksi="salinPose"])',
      )
      .forEach((e) => (e.disabled = s.terkunci))
    cari('#kaki button').disabled = s.terkunci
    kanal.forEach(
      (_, i) =>
        (cari('[data-kaki="' + i + '"]').value = s.pose.kaki?.[i] ?? 90),
    )
    cari('#durasi').value = s.pose.durasi
    cari('#ekspresi').innerHTML =
      '<option value="">Lanjutkan</option>' +
      s.proyek.wajah
        .map((w) => `<option value="${aman(w.nama)}">${aman(w.nama)}</option>`)
        .join('')
    cari('#ekspresi').value = s.pose.wajah || ''
    cari('#modus').value = s.pose.modus || 'ulang'
    this.sudut(s.pose)
  }
  sudut(pose) {
    pose.sudut.forEach((sudut, i) => {
      const geser = cari('#geser-' + i)
      geser
        .closest('.kendali-sendi')
        .classList.toggle('aktif', i === this.studio.sendi)
      geser.value = Math.round(sudut)
      geser.style.setProperty(
        '--isi',
        ((sudut - geser.min) * 100) / (geser.max - geser.min) + '%',
      )
      cari('#sudut-' + i).value = Math.round(sudut)
    })
  }
}
