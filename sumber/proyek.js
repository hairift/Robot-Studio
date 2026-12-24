import { kanal } from './sketsa.js'
import { robot } from './robot.js'
import { wajahAwal } from './ekspresi.js'

export function proyekBaru() {
  const contoh = [
    [90, 10, 10, 450, 'Senang'],
    [75, 85, 10, 500, 'Sapa'],
    [105, 130, 10, 350, 'Kedip'],
    [80, 65, 10, 350, 'Senang'],
    [100, 125, 10, 400, 'Sapa'],
    [90, 80, 80, 500, 'Kagum'],
    [90, 45, 45, 300, 'Senang'],
    [90, 10, 10, 550, 'Netral'],
  ]
  return {
    nama: 'Sapaan Mr Great',
    robot: 'mr-great',
    pengaturan: {},
    wajah: wajahAwal(),
    gerakan: [
      {
        nama: 'Halo dunia',
        bingkai: contoh.map(([a, b, c, durasi, wajah]) => ({
          sudut: [a, b, c],
          durasi,
          wajah,
        })),
      },
    ],
  }
}

function periksa(syarat, alasan) {
  if (!syarat) throw Error(alasan)
}
function daftar(isi, maksimum, minimum = 1) {
  return Array.isArray(isi) && isi.length >= minimum && isi.length <= maksimum
}
const teks = (nilai) => typeof nilai === 'string' && nilai.length <= 256
const angka = (n, a, b) => Number.isInteger(n) && n >= a && n <= b

export class Penyimpan {
  static periksa(p) {
    periksa(
      p?.robot === 'mr-great' &&
        teks(p.nama) &&
        daftar(p.gerakan, 500) &&
        daftar(p.wajah, 512),
      'Format proyek atau robot tidak sesuai.',
    )
    for (const g of p.gerakan) {
      periksa(
        teks(g.nama) && daftar(g.bingkai, 10000),
        'Gerakan harus memuat 1–10.000 bingkai.',
      )
      for (const b of g.bingkai) {
        periksa(
          daftar(b.sudut, 3, 3) &&
            b.sudut.every((n, i) => angka(n, ...robot.batas[i])),
          'Sudut di luar jangkauan Mr Great.',
        )
        periksa(
          b.kaki === undefined ||
            (daftar(b.kaki, 8, 8) && b.kaki.every((n) => angka(n, 0, 180))),
          'Sudut delapan servo harus berupa bilangan bulat 0–180°.',
        )
        periksa(
          angka(b.durasi, 1, 60000) &&
            teks(b.wajah ?? '') &&
            [undefined, 'ulang', 'sekali', 'balik'].includes(b.modus),
          'Durasi atau ekspresi tidak sesuai.',
        )
      }
    }
    const nama = new Set()
    for (const w of p.wajah) {
      periksa(
        /^[A-Za-z_]\w*$/.test(w.nama) &&
          teks(w.nama) &&
          !nama.has(w.nama) &&
          daftar(w.bingkai, 6) &&
          angka(w.fps, 1, 60) &&
          teks(w.kategori),
        'Periksa nama, jumlah bingkai dan laju wajah.',
      )
      nama.add(w.nama)
      for (const gambar of w.bingkai)
        periksa(
          daftar(gambar, 8192, 8192) && gambar.every((x) => x === 0 || x === 1),
          'Data piksel rusak.',
        )
    }
    periksa(
      p.pengaturan &&
        typeof p.pengaturan === 'object' &&
        !Array.isArray(p.pengaturan),
      'Pengaturan rusak.',
    )
    const tampilan = p.pengaturan.tampilan
    if (tampilan !== undefined) {
      periksa(
        tampilan &&
          typeof tampilan === 'object' &&
          [undefined, 'utuh', 'tembus', 'terbuka', 'rangka'].includes(
            tampilan.selubung,
          ) &&
          (tampilan.aksen === undefined ||
            /^#[a-f0-9]{6}$/i.test(tampilan.aksen)) &&
          ['tas', 'tutup', 'kisi', 'busur'].every(
            (k) =>
              tampilan[k] === undefined || typeof tampilan[k] === 'boolean',
          ),
        'Pengaturan model tidak sesuai.',
      )
    }
    return p
  }

  static kemas(p) {
    this.periksa(p)
    return JSON.stringify({
      ...p,
      versi: 1,
      wajah: p.wajah.map((w) => ({
        ...w,
        bingkai: w.bingkai.map((g) => {
          let hasil = ''
          for (let i = 0; i < 8192; i += 4)
            hasil += (
              8 * g[i] +
              4 * g[i + 1] +
              2 * g[i + 2] +
              g[i + 3]
            ).toString(16)
          return hasil
        }),
      })),
    })
  }

  static baca(isi, pemetaan) {
    const data = JSON.parse(isi)
    if (data.sequences && pemetaan) return this.konversi(data, pemetaan)
    periksa(
      data.versi === 1 && daftar(data.wajah, 512),
      'Versi proyek belum didukung.',
    )
    for (const w of data.wajah) {
      periksa(daftar(w.bingkai, 6), 'Jumlah gambar tidak sesuai.')
      w.bingkai = w.bingkai.map(this.piksel)
    }
    return this.periksa(data)
  }

  static piksel(heksa) {
    periksa(
      typeof heksa === 'string' && /^[a-f0-9]{2048}$/i.test(heksa),
      'Bitmap harus berukuran 128 × 64.',
    )
    return Array.from(
      { length: 8192 },
      (_, i) => (parseInt(heksa[i >> 2], 16) >> (3 - (i % 4))) & 1,
    )
  }

  static konversi(data, peta) {
    const p = proyekBaru()
    p.nama = data.meta?.name || 'Impor gerak'
    const wajahAsal = Object.values(data.faces ?? {})
    periksa(wajahAsal.length <= 512, 'Terlalu banyak ekspresi.')
    for (const w of wajahAsal) {
      periksa(daftar(w.frames, 6), 'Jumlah bingkai ekspresi tidak sesuai.')
      p.wajah = p.wajah.filter((a) => a.nama !== w.name)
      p.wajah.push({
        nama: w.name,
        kategori: 'Impor',
        fps: w.fps || 4,
        bingkai: w.frames.map(this.piksel),
      })
    }
    p.gerakan = Object.values(data.sequences)
      .filter((g) => g.frames.length)
      .map((g) => ({
        nama: g.name,
        bingkai: g.frames.map((b) => ({
          kaki: kanal.map((k) => b.angles[k] ?? 90),
          sudut: peta.map((k, i) => {
            const [a, z] = robot.batas[i]
            return k === '-'
              ? robot.diam[i]
              : Math.round(a + ((b.angles[k] ?? 90) * (z - a)) / 180)
          }),
          durasi: Math.max(1, b.delay_ms),
          wajah: b.face || 'Netral',
          modus:
            { once: 'sekali', pingpong: 'balik', boomerang: 'balik' }[
              b.face_mode
            ] || 'ulang',
        })),
      }))
    return this.periksa(p)
  }
}
export function proyekKaki() {
  const proyek = proyekBaru()
  proyek.nama = 'Uji delapan servo'
  proyek.gerakan = [
    {
      nama: 'Gerak bergantian',
      bingkai: Array.from({ length: 3 }, (_, i) => ({
        sudut: [...robot.diam],
        kaki: Array.from(
          { length: 8 },
          (_, j) => 90 + (i === 1 ? (j % 2 ? 5 : -5) : 0),
        ),
        durasi: 900,
        wajah: 'Netral',
      })),
    },
  ]
  return proyek
}
