import { test as uji } from 'node:test'
import tegas from 'node:assert/strict'
import { Bidang } from '../sumber/piksel.js'
import { buatTajuk, bacaTajuk, namaSah } from '../sumber/tajuk.js'

uji('garis rapat dan isi hanya mencapai bagian dalam', () => {
  const bidang = new Bidang()
  bidang.bentuk('kotak', 10, 10, 20, 20, (x, y) => bidang.titik(x, y, 1))
  bidang.isi(15, 15, 1)
  tegas.equal(bidang.data.filter(Boolean).length, 121)
  bidang.isi(0, 0, 1)
  tegas.ok(bidang.data.every(Boolean))
})

uji('pilihan bisa disalin dan dipindah ke ujung layar', () => {
  const bidang = new Bidang()
  bidang.titik(2, 2, 1)
  const pilihan = { x: 0, y: 0, lebar: 3, tinggi: 3 }
  const salinan = bidang.salin(pilihan)
  bidang.tempel(pilihan)
  bidang.tempel({ ...salinan, x: 125, y: 61 })
  tegas.equal(bidang.data.at(-1), 1)
  tegas.equal(bidang.data.filter(Boolean).length, 1)
})

uji('ambang dan difusi galat mengabaikan piksel transparan', () => {
  const data = new Uint8ClampedArray(8192 * 4).fill(127)
  for (let i = 3; i < data.length; i += 4) data[i] = 255
  data[3] = 0
  const gambar = { getImageData: () => ({ data }) }
  tegas.ok(!Bidang.dariGambar(gambar).data.some(Boolean))
  const baur = Bidang.dariGambar(gambar, 128, true)
  tegas.equal(baur.data[0], 0)
  tegas.ok(baur.data.filter(Boolean).length > 3500)
})

uji(
  'tajuk mempertahankan deklarasi tambahan, indeks renggang dan gambar kosong',
  () => {
    const gambar = Array(8192).fill(0)
    gambar[0] = 1
    const tajuk = buatTajuk([
      { nama: 'Tawa', bingkai: [gambar, gambar], urutan: [0, 2] },
      { nama: 'Lain', bingkai: [Array(8192).fill(0)], tanpaData: true },
    ])
    tegas.match(tajuk, /0x80, 0x00/)
    tegas.match(tajuk, /epd_bitmap_Tawa_2/)
    const data = bacaTajuk(tajuk)
    tegas.equal(data[1].tanpaData, true)
    data[1].bingkai[0][1] = 1
    const baru = buatTajuk(data, tajuk + '\n#define PENTING 1')
    tegas.match(baru, /#define PENTING 1/)
    tegas.equal(bacaTajuk(baru)[1].bingkai[0][1], 1)
    tegas.match(baru, /epd_bitmap_Tawa_2/)
  },
)

uji('nama ganda dan larik pendek ditolak', () => {
  tegas.equal(namaSah('1nama'), false)
  tegas.equal(namaSah('Contoh_1'), false)
  tegas.throws(() => bacaTajuk('#define FACE_LIST X(a) X(a)'))
  tegas.throws(() => bacaTajuk('const uint8_t epd_bitmap_salah[] = { 0 };'))
})
