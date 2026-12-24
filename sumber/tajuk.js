const polaDaftar =
  /^[ \t]*#define[ \t]+FACE_LIST\b(?:[^\r\n]*\\\r?\n)*[^\r\n]*/m
const polaLarik =
  /^[ \t]*(?:(?:static|extern|const|PROGMEM)\s+)*(?:unsigned\s+char|uint8_t)\s+epd_bitmap_(\w+)\s*\[\s*\d*\s*\]\s*(?:PROGMEM\s*)?=\s*\{([^}]*)\}\s*;/gm

export function namaSah(nama) {
  return (
    nama.length <= 256 && /^[a-zA-Z_]\w*$/.test(nama) && !/_[1-5]$/.test(nama)
  )
}

function larik(nama, bingkai) {
  const baris = []
  for (let y = 0; y < 64; y++) {
    const nilai = []
    for (let x = 0; x < 128; x += 8) {
      let angka = 0
      for (let i = 0; i < 8; i++)
        angka = (angka << 1) | bingkai[y * 128 + x + i]
      nilai.push('0x' + angka.toString(16).padStart(2, '0'))
    }
    baris.push('  ' + nilai.join(', '))
  }
  return (
    'const unsigned char epd_bitmap_' +
    nama +
    '[] PROGMEM = {\n' +
    baris.join(',\n') +
    '\n};'
  )
}

export function buatTajuk(wajah, sumber = '') {
  const daftar =
    '#define FACE_LIST ' +
    wajah.map((item) => 'X(' + item.nama + ')').join(' \\\n  ')
  const data = new Map()
  for (const item of wajah) {
    if (!namaSah(item.nama)) throw Error('Nama tidak sah untuk C: ' + item.nama)
    if (
      item.tanpaData &&
      item.bingkai.length === 1 &&
      !item.bingkai[0].some(Boolean)
    )
      continue
    item.bingkai.forEach((gambar, i) => {
      const urut = item.urutan?.[i] ?? i
      const nama = item.nama + (urut ? '_' + urut : '')
      data.set(nama, larik(nama, gambar))
    })
  }
  const gabung = () => [...data.values()].join('\n\n')
  if (!sumber)
    return (
      '#pragma once\n#include <Arduino.h>\n\n' +
      daftar +
      '\n\n' +
      gabung() +
      '\n'
    )
  // Pertahankan deklarasi, posisi dan tipe larik yang ada. Larik tambahan
  // ditempatkan setelah larik terakhir, sebelum penutup makro tautan luar.
  const asal = sumber.replace(polaDaftar, daftar)
  let sisa = Array.from(asal.matchAll(polaLarik)).length
  if (!sisa) return asal + '\n' + gabung()
  const hasil = asal.replace(polaLarik, (lama, nama) => {
    const baru = data.get(nama)
    data.delete(nama)
    const isi = baru
      ? lama.slice(0, lama.indexOf('{')) + baru.slice(baru.indexOf('{'))
      : ''
    return --sisa === 0 && data.size ? isi + '\n\n' + gabung() : isi
  })
  return (polaDaftar.test(sumber) ? '' : daftar + '\n') + hasil
}

export function bacaTajuk(sumber) {
  const daftar = sumber.match(polaDaftar)?.[0]
  const nama = Array.from(
    daftar?.matchAll(/\bX\s*\(\s*(\w+)\s*\)/g) ?? [],
    (kecocokan) => kecocokan[1],
  )
  const gambar = new Map()
  for (const [, kunci, isi] of sumber.matchAll(polaLarik)) {
    const bilangan = isi
      .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')
      .split(',')
      .map((isi) => isi.trim())
      .filter(Boolean)
    if (
      bilangan.length !== 1024 ||
      bilangan.some(
        (isi) => !/^(0x[\da-f]+|0b[01]+|\d+)$/i.test(isi) || Number(isi) > 255,
      )
    )
      throw Error('Larik ' + kunci + ' harus berisi 1.024 byte (128 × 64).')
    if (gambar.has(kunci)) throw Error('Larik ganda: ' + kunci)
    const dasar = kunci.replace(/_[1-5]$/, '')
    if (!nama.includes(dasar)) nama.push(dasar)
    gambar.set(
      kunci,
      bilangan.flatMap((isi) =>
        Array.from({ length: 8 }, (_, i) => (Number(isi) >> (7 - i)) & 1),
      ),
    )
  }
  if (nama.length > 512) throw Error('Maksimal 512 wajah per tajuk.')
  if (
    !nama.length ||
    new Set(nama).size !== nama.length ||
    nama.some((item) => !namaSah(item))
  )
    throw Error('Nama wajah ganda atau format tajuk tidak dikenali.')
  return nama.map((nama) => {
    const bingkai = [],
      urutan = []
    for (let i = 0; i < 6; i++) {
      const data = gambar.get(nama + (i ? '_' + i : ''))
      if (data) {
        urutan.push(i)
        bingkai.push(data)
      }
    }
    return {
      nama,
      urutan,
      kategori: 'Tajuk',
      fps: 6,
      bingkai: bingkai.length ? bingkai : [Array(8192).fill(0)],
      tanpaData: !bingkai.length,
    }
  })
}
