import { papan, buatSketsa } from './sketsa.js'
import { RiwayatProyek } from './pusat.js'
import { Penyimpan, proyekBaru } from './proyek.js'
import { buatTajuk } from './tajuk.js'
export { proyekBaru }

const kunci = 'robot-studio-proyek-1'
let penunda
export function cadangkan(studio, segera = false) {
  clearTimeout(penunda)
  if (!segera) {
    penunda = setTimeout(() => cadangkan(studio, true), 350)
    return
  }
  try {
    localStorage.setItem(kunci, Penyimpan.kemas(studio.proyek))
  } catch {
    studio.pesan('Cadangan gagal. Simpan proyek ke berkas.')
  }
}
export function pulihkan() {
  try {
    const data = localStorage.getItem(kunci)
    if (data) return Penyimpan.baca(data)
  } catch {
    return null
  }
  return null
}

function unduh(nama, isi) {
  const tautan = document.createElement('a')
  tautan.href = URL.createObjectURL(
    new Blob([isi], { type: 'application/octet-stream' }),
  )
  tautan.download = nama.replace(/[^\w. -]/g, '_')
  tautan.click()
  setTimeout(() => URL.revokeObjectURL(tautan.href), 30000)
}

export function simpan(studio) {
  try {
    unduh(studio.proyek.nama + '.robotstudio', Penyimpan.kemas(studio.proyek))
    RiwayatProyek.catat(studio.proyek).catch(() =>
      studio.pesan('Unduhan dimulai. Riwayat lokal tidak tersedia.'),
    )
  } catch (galat) {
    studio.pesan(galat.message)
  }
}

export function buka(studio) {
  const masukan = document.createElement('input')
  masukan.type = 'file'
  masukan.accept = '.robotstudio,.sesproj,.json'
  masukan.onchange = async () => {
    const berkas = masukan.files[0]
    if (!berkas) return
    try {
      if (berkas.size > 32 * 1024 * 1024) throw Error('Berkas melebihi 32 MB.')
      let peta
      if (/\.sesproj$/i.test(berkas.name)) {
        const pilihan = prompt(
          'Pilih kanal pratinjau untuk kepala, tangan kanan, tangan kiri. Pisahkan dengan koma. Gunakan tanda - untuk posisi diam. Sudut akan diskalakan ke batas Mr Great.',
          '-,R1,L1',
        )
        if (!pilihan) return
        peta = pilihan
          .toUpperCase()
          .split(',')
          .map((x) => x.trim())
        if (peta.length !== 3 || peta.some((x) => !/^([RL][1-4]|-)$/.test(x)))
          throw Error('Gunakan tiga kanal R1–R4, L1–L4 atau -.')
      }
      const proyek = Penyimpan.baca(await berkas.text(), peta)
      if (
        confirm(
          'Buka proyek dan ganti sesi aktif? Perubahan yang belum disimpan akan hilang.',
        )
      ) {
        studio.muat(proyek)
        RiwayatProyek.catat(proyek).catch(() =>
          studio.pesan('Riwayat lokal tidak tersedia.'),
        )
      }
    } catch (galat) {
      studio.pesan('Gagal membuka proyek. ' + galat.message)
    }
  }
  masukan.click()
}

export function kodeGerak(gerakan) {
  const awal = `#pragma once
#include <stdint.h>
#include <stddef.h>

// Sudut logis Mr Great. Pembalikan servo kiri ditangani pengendali.
typedef void (*PenerimaPose)(int kepala, int kanan, int kiri, int durasi_ms,
                              const char *wajah, const char *modus);
`
  return (
    awal +
    gerakan
      .map((gerak, i) => {
        const nama =
          'Gerak_' + (i + 1) + '_' + gerak.nama.replace(/[^a-z0-9_]/gi, '_')
        const baris = gerak.bingkai.map(
          (b) =>
            `  pose(${b.sudut.join(', ')}, ${b.durasi}, "${(b.wajah || '').replace(/[^a-z0-9_]/gi, '_')}", "${b.modus || 'ulang'}");`,
        )
        return `\nstatic inline void run${nama}Pose(PenerimaPose pose) {\n${baris.join('\n')}\n}\n`
      })
      .join('')
  )
}

export function kodePengendali(gerak) {
  return `#pragma once
#include "servo_controller.h"

static const ServoController::ServoStep langkah_studio[] = {
${gerak.bingkai.map((b) => '    {' + [...b.sudut, b.durasi].join(', ') + '},').join('\n')}
};
static constexpr int jumlah_studio = sizeof(langkah_studio)/sizeof(langkah_studio[0]);
`
}

export function ekspor(studio) {
  const panel = document.createElement('dialog')
  panel.className = 'ekspor'
  panel.innerHTML = `<form method="dialog"><strong>Ekspor kode</strong><button>Tutup</button></form>
    <select aria-label="Jenis kode">
    <option>Mr Great v1.1 · Gerakan aktif</option>
    <option>C / Arduino · Gerakan aktif</option>
    <option>C / Arduino · Semua gerakan proyek</option>
    <option>OLED · Semua ekspresi</option>
    ${Object.entries(papan)
      .map(
        ([kode, profil]) =>
          `<option value="${kode}">Arduino .ino · ${profil.nama}</option>`,
      )
      .join('')}</select>
    <section class="pin-sketsa" hidden>
      <label>GPIO servo<input aria-label="GPIO servo"></label>
      <label>SDA, SCL<input aria-label="GPIO layar"></label>
      <p></p>
    </section>
    <textarea readonly aria-label="Pratinjau kode" spellcheck="false"></textarea>
    <footer><button>Salin kode</button><button>Unduh .h</button></footer>`
  document.body.append(panel)
  const pilih = panel.querySelector('select'),
    isi = panel.querySelector('textarea')
  const [salin, simpan] = panel.querySelectorAll('footer button')
  const bagian = panel.querySelector('.pin-sketsa')
  const [servo, layar] = bagian.querySelectorAll('input')
  const nomor = (masukan) =>
    masukan.value
      .split(',')
      .map((n) => (/^\d+$/.test(n.trim()) ? Number(n) : NaN))
  pilih.onchange = () => {
    const profil = papan[pilih.value]
    bagian.hidden = !profil
    if (profil) {
      servo.value = profil.pin.join(', ')
      layar.value = profil.layar.join(', ')
      bagian.querySelector('p').textContent =
        profil.pin.length === 3
          ? 'Kepala, kanan, kiri · Gerakan aktif · G untuk mulai, X untuk lepas.'
          : 'R1, R2, L1, L2, R4, R3, L3, L4 · Atur setiap bingkai di Delapan servo. Sudut kosong memakai 90°.'
    }
    simpan.textContent = profil ? 'Unduh .ino' : 'Unduh .h'
    perbarui()
  }
  bagian.oninput = perbarui
  function perbarui() {
    salin.textContent = 'Salin kode'
    try {
      isi.value = papan[pilih.value]
        ? buatSketsa(
            studio.gerak,
            studio.proyek.wajah,
            pilih.value,
            nomor(servo),
            nomor(layar),
          )
        : [
            () => kodePengendali(studio.gerak),
            () => kodeGerak([studio.gerak]),
            () => kodeGerak(studio.proyek.gerakan),
            () => buatTajuk(studio.proyek.wajah),
          ][pilih.selectedIndex]()
      salin.disabled = simpan.disabled = false
    } catch (galat) {
      isi.value = galat.message
      salin.disabled = simpan.disabled = true
    }
  }
  salin.onclick = async () => {
    try {
      await navigator.clipboard.writeText(isi.value)
      salin.textContent = 'Tersalin'
    } catch {
      isi.select()
      salin.textContent = 'Tekan Ctrl+C'
    }
  }
  simpan.onclick = () =>
    unduh(
      papan[pilih.value]
        ? pilih.value === 'utama'
          ? 'MrGreat.ino'
          : 'DelapanServo.ino'
        : [
            'langkah-studio.h',
            'gerakan.h',
            'semua-gerakan.h',
            'face-bitmaps.h',
          ][pilih.selectedIndex],
      isi.value,
    )
  panel.onclose = () => panel.remove()
  pilih.onchange()
  panel.showModal()
}
