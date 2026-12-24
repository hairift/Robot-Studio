// Bidang kerja selalu satu byte per piksel. Pemadatan hanya dilakukan saat penyimpanan.
export class Bidang {
  constructor(data = new Uint8Array(8192)) {
    this.data = data
  }

  titik(x, y, nilai) {
    if (x >= 0 && x < 128 && y >= 0 && y < 64) this.data[y * 128 + x] = nilai
  }

  garis(x, y, u, v, kuas) {
    const langkah = Math.max(1, Math.abs(u - x), Math.abs(v - y))
    for (let i = 0; i <= langkah; i++) {
      kuas(
        Math.round(x + ((u - x) * i) / langkah),
        Math.round(y + ((v - y) * i) / langkah),
      )
    }
  }

  bentuk(alat, x, y, u, v, kuas) {
    if (alat === 'kotak') {
      this.garis(x, y, u, y, kuas)
      this.garis(u, y, u, v, kuas)
      this.garis(u, v, x, v, kuas)
      this.garis(x, v, x, y, kuas)
    } else if (alat === 'elips') {
      for (let i = 0; i < 512; i++) {
        const sudut = (Math.PI * i) / 256
        kuas(
          Math.round((x + u + (u - x) * Math.cos(sudut)) / 2),
          Math.round((y + v + (v - y) * Math.sin(sudut)) / 2),
        )
      }
    } else {
      this.garis(x, y, u, v, kuas)
    }
  }

  isi(x, y, nilai) {
    if (this.data[y * 128 + x] === nilai) return
    const antrean = [y * 128 + x]
    while (antrean.length) {
      const i = antrean.pop()
      if (this.data[i] === nilai) continue
      this.data[i] = nilai
      if (i >= 128) antrean.push(i - 128)
      if (i < 8064) antrean.push(i + 128)
      if (i % 128) antrean.push(i - 1)
      if (i % 128 < 127) antrean.push(i + 1)
    }
  }

  salin({ x, y, lebar, tinggi }) {
    const bagian = new Uint8Array(lebar * tinggi)
    for (let j = 0; j < tinggi; j++) {
      for (let i = 0; i < lebar; i++)
        bagian[j * lebar + i] = this.data[(j + y) * 128 + x + i]
    }
    return { x, y, lebar, tinggi, bagian }
  }

  tempel({ x, y, lebar, tinggi, bagian }) {
    for (let j = 0; j < tinggi; j++) {
      for (let i = 0; i < lebar; i++)
        this.titik(x + i, y + j, bagian?.[j * lebar + i] ?? 0)
    }
  }

  static dariGambar(konteks, ambang = 128, baur = false) {
    const warna = konteks.getImageData(0, 0, 128, 64).data
    const hasil = new Bidang()
    const terang = new Float32Array(8192)
    for (let i = 0; i < 8192; i++) {
      const posisi = i * 4
      const nilai =
        terang[i] +
        ((warna[posisi] * 0.299 +
          warna[posisi + 1] * 0.587 +
          warna[posisi + 2] * 0.114) *
          warna[posisi + 3]) /
          255
      hasil.data[i] = Number(nilai >= ambang)
      if (baur) {
        // Difusi galat Floyd–Steinberg tanpa merembet ke ujung baris lain.
        const galat = (nilai - 255 * hasil.data[i]) / 16
        if (i % 128 < 127) terang[i + 1] += galat * 7
        if (i < 8064) {
          if (i % 128) terang[i + 127] += galat * 3
          terang[i + 128] += galat * 5
          if (i % 128 < 127) terang[i + 129] += galat
        }
      }
    }
    return hasil
  }
}
