import { mkdirSync as buat, writeFileSync as tulis } from 'node:fs'
import { proyekBaru, proyekKaki } from '../sumber/proyek.js'
import { buatSketsa } from '../sumber/sketsa.js'
const proyek = proyekBaru()
const contoh = proyek.gerakan[0]
const uji = proyekKaki().gerakan[0]
for (const [nama, gerak, kunci] of [
  ['MrGreat', contoh, 'utama'],
  ['DelapanServo', uji, 'mini'],
]) {
  buat('arduino/' + nama, { recursive: true })
  tulis(
    'arduino/' + nama + '/' + nama + '.ino',
    buatSketsa(gerak, proyek.wajah, kunci),
  )
}
