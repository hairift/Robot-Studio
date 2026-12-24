import { Bidang } from './piksel.js'

export function wajahAwal() {
  return [
    'Netral',
    'Senang',
    'Sedih',
    'Marah',
    'Kagum',
    'Cinta',
    'Kedip',
    'Tidur',
    'Sapa',
    'Bingung',
    'Fokus',
    'Kaget',
  ].map((nama, i) => ({
    nama,
    kategori: i < 6 ? 'Emosi' : 'Aksi',
    fps: 4,
    bingkai: [0, 1, 2, 1].map((tahap) => gambar(i, tahap)),
  }))
}

// Ekspresi asli dengan dua mata, kilau dan mulut berbasis kurva.
function gambar(i, tahap) {
  const bidang = new Bidang()
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 128; x++) {
      const a = x - 63.5,
        b = Math.abs(a) - 28,
        c = y - 25 + tahap
      let nyala =
        (b / 9) ** 2 + (c / 15) ** 2 <= 1 && (b + 3) ** 2 + (c + 7) ** 2 > 8
      if (i === 1 || (i === 6 && a < 0 && tahap !== 2) || i === 8)
        nyala = Math.abs(c - 0.06 * b * b) < 3 && Math.abs(b) < 13
      if (i === 7) nyala = Math.abs(c + 0.045 * b * b) < 3 && Math.abs(b) < 13
      if (i === 3) nyala &&= c >= -b * 0.8
      if (i === 10) nyala = Math.abs(c) < 4 && Math.abs(b) < 14
      if (i === 9 && a < 0) nyala &&= Math.abs(c) < 5
      if (i === 5) {
        const u = b / (11 + tahap),
          v = -c / (11 + tahap)
        nyala = (u * u + v * v - 1) ** 3 - u * u * v ** 3 < 0
      }
      if (i === 4)
        nyala =
          Math.sqrt(Math.abs(b)) + Math.sqrt(Math.abs(c)) < 4.2 + tahap * 0.15
      if (i === 8)
        nyala ||= y > 36 && y < 42 && Math.abs(b - 7) < 7 && (x + y) % 4 < 2
      if (i === 11) nyala = Math.abs(b * b + c * c - (110 + tahap * 15)) < 48
      if (i === 2 && c > 15 && c < 20 + tahap * 4 && Math.abs(b - 4) < 2)
        nyala = true
      if ([4, 7, 11].includes(i))
        nyala ||= Math.abs(a * a + (y - 48) ** 2 - (20 + tahap * 10)) < 16
      else if (Math.abs(a) < 12)
        nyala ||=
          Math.abs(
            y - 47 - ([2, 3, 9].includes(i) ? -1 : 1) * (5 - a * a * 0.045),
          ) < 2
      if (nyala) bidang.titik(x, y, 1)
    }
  return Array.from(bidang.data)
}
