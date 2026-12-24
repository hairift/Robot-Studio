import { test as uji } from 'node:test'
import tegas from 'node:assert/strict'
import { readFileSync as baca } from 'node:fs'
import { buatSketsa, kanal, papan, halamanLayar } from '../sumber/sketsa.js'
import { proyekBaru, proyekKaki, Penyimpan } from '../sumber/proyek.js'

uji('kedua contoh Arduino sama dengan keluaran studio', () => {
  for (const [nama, p, kunci] of [
    ['MrGreat', proyekBaru(), 'utama'],
    ['DelapanServo', proyekKaki(), 'mini'],
  ]) {
    const kode = buatSketsa(p.gerakan[0], p.wajah, kunci)
    tegas.equal(
      kode,
      baca('arduino/' + nama + '/' + nama + '.ino', 'utf8').replaceAll(
        '\r\n',
        '\n',
      ),
    )
    tegas.match(kode, /void setup\(\)/)
    tegas.match(kode, /void loop\(\)/)
  }
})
uji('kanal asli bertahan saat impor, simpan dan ekspor ke semua papan', () => {
  const sudut = [1, 23, 34, 45, 56, 67, 78, 89]
  const data = {
    sequences: {
      uji: {
        name: 'Uji',
        frames: [
          {
            angles: Object.fromEntries(kanal.map((k, i) => [k, sudut[i]])),
            delay_ms: 321,
            face_mode: 'boomerang',
          },
        ],
      },
    },
  }
  const p = Penyimpan.baca(
    Penyimpan.kemas(Penyimpan.baca(JSON.stringify(data), ['-', 'R1', 'L1'])),
  )
  const gerak = p.gerakan[0]
  tegas.deepEqual(gerak.bingkai[0].kaki, sudut)
  for (const k of Object.keys(papan).slice(1)) {
    tegas.ok(
      buatSketsa(gerak, p.wajah, k).includes(
        '{{1, 23, 34, 45, 56, 67, 78, 89}, 321, 0, 2}',
      ),
    )
  }
  gerak.bingkai[0].kaki[1] = 181
  tegas.throws(() => Penyimpan.kemas(p))
  tegas.throws(() => buatSketsa(gerak, p.wajah, 'mini'))
})
uji('pin ganda dan ekspresi yang hilang ditolak', () => {
  const p = proyekBaru()
  tegas.throws(() => buatSketsa(p.gerakan[0], p.wajah, 'utama', [10, 38, 39]))
  tegas.throws(() => buatSketsa(p.gerakan[0], []))
})
uji('susunan bit OLED mengikuti halaman vertikal SSD1306', () => {
  const g = Array(8192).fill(0)
  for (const i of [0, 896, 1024, 8191]) g[i] = 1
  const data = halamanLayar(g)
  tegas.equal(data[0], 129)
  tegas.equal(data[128], 1)
  tegas.equal(data[1023], 128)
})
