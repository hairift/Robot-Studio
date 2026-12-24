import daftar from './gerak.json' with { type: 'json' }
export const bawaan = daftar.map(([nama, wajah, langkah]) => ({
  nama,
  bingkai: langkah.map(([kepala, kanan, kiri, durasi]) => ({
    sudut: [kepala, kanan, kiri],
    durasi,
    wajah,
  })),
}))
