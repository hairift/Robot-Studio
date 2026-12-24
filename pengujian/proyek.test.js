import { test as uji } from 'node:test'
import tegas from 'node:assert/strict'
import { Penyimpan, proyekBaru } from '../sumber/proyek.js'
import { bawaan } from '../sumber/gerakan.js'
import { buatTajuk, bacaTajuk } from '../sumber/tajuk.js'
import { kodeGerak, kodePengendali } from '../sumber/berkas.js'
import { writeFileSync as tulis } from 'node:fs'
uji('seluruh gerak firmware dan piksel utuh setelah disimpan', () => {
  tegas.equal(bawaan.length, 47)
  const p = { ...proyekBaru(), gerakan: bawaan }
  const hasil = Penyimpan.baca(Penyimpan.kemas(p))
  tegas.deepEqual(hasil, { ...p, versi: 1 })
})
uji('menolak gerakan rusak dan sudut di luar jangkauan', () => {
  const p = proyekBaru()
  p.gerakan[0].bingkai[0].sudut[0] = 141
  tegas.throws(() => Penyimpan.kemas(p))
  p.gerakan = []
  tegas.throws(() => Penyimpan.kemas(p))
})
uji('tajuk OLED mempertahankan seluruh bit', () => {
  const wajah = proyekBaru().wajah
  const hasil = bacaTajuk(buatTajuk(wajah))
  tegas.deepEqual(
    hasil.map((w) => w.bingkai),
    wajah.map((w) => w.bingkai),
  )
})
uji('impor tiga kanal dari proyek delapan servo', () => {
  const data = {
    sequences: {
      uji: {
        name: 'Uji',
        frames: [{ angles: { L1: 0, R1: 180 }, delay_ms: 400 }],
      },
    },
  }
  const p = Penyimpan.baca(JSON.stringify(data), ['-', 'R1', 'L1'])
  tegas.deepEqual(p.gerakan[0].bingkai[0].sudut, [90, 130, 10])
})
uji('ekspor menghasilkan satu langkah untuk setiap pose', () => {
  const kode = kodeGerak(bawaan)
  tegas.equal(
    kode.match(/  pose\(/g).length,
    bawaan.flatMap((g) => g.bingkai).length,
  )
  tegas.match(kodePengendali(bawaan[0]), /90, 10, 10, 300/)
  if (process.env.UJI_KOMPILASI) tulis('sementara/uji.cpp', kode)
})
import { readFileSync as baca } from 'node:fs'
import { proyekKosong } from '../sumber/pusat.js'
import { robot } from '../sumber/robot.js'

uji('rakitan memiliki semua poros dan bahan wajah', () => {
  const model = baca('publik/mr-great.glb')
  tegas.equal(model.toString('ascii', 0, 4), 'glTF')
  const data = JSON.parse(
    model.toString('utf8', 20, 20 + model.readUInt32LE(12)),
  )
  for (const nama of ['Kepala', 'Kanan', 'Kiri', 'Badan', 'Dalam']) {
    tegas.ok(data.nodes.find((n) => n.name === nama)?.children.length)
  }
  tegas.ok(data.images.length >= 2)
})

uji('proyek kosong terpisah dari robot dan pustaka', () => {
  const proyek = proyekKosong()
  tegas.equal(proyek.gerakan[0].bingkai.length, 1)
  proyek.gerakan[0].bingkai[0].sudut[0] = 60
  tegas.equal(robot.diam[0], 90)
  proyek.pengaturan.tampilan = {
    selubung: 'tembus',
    tas: false,
    aksen: '#1347bd',
  }
  tegas.deepEqual(
    Penyimpan.baca(Penyimpan.kemas(proyek)).pengaturan,
    proyek.pengaturan,
  )
  proyek.pengaturan.tampilan.tas = 1
  tegas.throws(() => Penyimpan.kemas(proyek))
})
