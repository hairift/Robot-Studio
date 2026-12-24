import uji from 'node:test'
import pastikan from 'node:assert/strict'
import { Dokumen } from '../sumber/dokumen.js'
import { proyekBaru } from '../sumber/proyek.js'
import { robot } from '../sumber/robot.js'

class DokumenUji extends Dokumen {
  constructor() {
    super()
    this.muat(proyekBaru())
  }
  jeda() {}
  lukis() {}
  tampilkanGerak() {}
  pilihSendi() {}
  tinjau() {}
}

uji('Bingkai terpilih dipindah berurutan dan dapat dikembalikan', () => {
  const data = new DokumenUji()
  const asal = structuredClone(data.gerak.bingkai)
  data.pilih(1)
  data.pilih(3, true)
  data.pindah(0)
  pastikan.deepEqual(data.gerak.bingkai.slice(0, 2), [asal[1], asal[3]])
  data.batal()
  pastikan.deepEqual(data.gerak.bingkai, asal)
  pastikan.deepEqual(data.urutan, [1, 3])
  data.ulangi()
  pastikan.deepEqual(data.urutan, [0, 1])
})

uji('Cermin servo dan batas sudut berlaku untuk seluruh rentang dalam satu langkah riwayat', () => {
  const data = new DokumenUji()
  const awal = structuredClone(data.gerak.bingkai)
  data.pilih(2, false, true)
  data.cermin = true
  data.aturSudut(1, 60)
  data.aturSudut(1, 170, true)
  for (const i of [0, 1, 2]) {
    pastikan.deepEqual(data.gerak.bingkai[i].sudut.slice(1), [robot.batas[1][1], robot.batas[2][1]])
  }
  data.batal()
  pastikan.deepEqual(data.gerak.bingkai, awal)
})

uji('Penyisipan menyalin pose dan penghapusan total menyisakan pose awal', () => {
  const data = new DokumenUji()
  const awal = data.pose
  data.sisipkan([awal])
  data.aturSudut(0, 110, true)
  pastikan.notEqual(data.pose.sudut[0], awal.sudut[0])
  data.pilih(0)
  data.pilih(data.gerak.bingkai.length - 1, false, true)
  data.hapus()
  pastikan.deepEqual(data.gerak.bingkai, [data.kosong()])
})
