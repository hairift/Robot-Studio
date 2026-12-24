import { Penyimpan, proyekBaru, proyekKaki } from './proyek.js'
import { robot } from './robot.js'

export class RiwayatProyek {
  static sambung() {
    return new Promise((selesai, gagal) => {
      const permintaan = indexedDB.open('robot-studio', 1)
      permintaan.onupgradeneeded = () =>
        permintaan.result.createObjectStore('proyek', { keyPath: 'nama' })
      permintaan.onsuccess = () => selesai(permintaan.result)
      permintaan.onerror = () => gagal(permintaan.error)
    })
  }
  static async akses(aksi) {
    const basis = await this.sambung()
    try {
      return await new Promise((selesai, gagal) => {
        const transaksi = basis.transaction('proyek', 'readwrite')
        const tabel = transaksi.objectStore('proyek')
        aksi?.(tabel)
        const semua = tabel.getAll()
        let daftar
        semua.onsuccess = () => {
          daftar = semua.result.sort((a, b) => b.waktu - a.waktu)
          for (const lama of daftar.splice(5)) tabel.delete(lama.nama)
        }
        transaksi.oncomplete = () => selesai(daftar)
        transaksi.onabort = () => gagal(transaksi.error)
      })
    } finally {
      basis.close()
    }
  }
  static catat(proyek) {
    const isi = Penyimpan.kemas(proyek)
    return this.akses((tabel) =>
      tabel.put({ nama: proyek.nama, isi, waktu: Date.now() }),
    )
  }
}

export function pusatProyek(studio) {
  const panel = document.createElement('dialog')
  panel.className = 'ekspor pusat'
  panel.innerHTML = `<form method="dialog"><strong>Pusat proyek</strong><button>Tutup</button></form>
    <section><strong></strong><p></p></section>
    <footer><button>Proyek kosong</button><button>Contoh sapaan</button><button>Uji 8 servo</button><button>Buka berkas</button></footer>
    <h3>Proyek terbaru</h3><div></div>`
  panel.querySelector('section strong').textContent = robot.nama
  panel.querySelector('p').textContent = robot.sendi
    .map((nama, i) => nama + ' · GPIO ' + robot.pin[i])
    .join('   /   ')
  document.body.append(panel)
  panel.onclose = () => panel.remove()
  panel.showModal()
  const muat = (proyek) => {
    if (
      confirm(
        'Ganti sesi aktif? Simpan dahulu jika perubahan masih diperlukan.',
      )
    ) {
      panel.close()
      studio.muat(proyek)
    }
  }
  const [kosong, contoh, kaki, buka] = panel.querySelectorAll('footer button')
  kosong.onclick = () => muat(proyekKosong())
  contoh.onclick = () => muat(proyekBaru())
  kaki.onclick = () => {
    muat(proyekKaki())
    if (!panel.open) document.querySelector('#kaki').open = true
  }
  buka.onclick = () => {
    panel.close()
    studio.jalankan('buka')
  }
  const wadah = panel.querySelector('div')
  async function daftar(aksi) {
    try {
      const isi = await RiwayatProyek.akses(aksi)
      wadah.textContent = isi.length
        ? ''
        : 'Proyek yang dibuka atau disimpan akan muncul di sini.'
      for (const data of isi) {
        const baris = document.createElement('article')
        const pilih = document.createElement('button')
        pilih.textContent = data.nama
        pilih.onclick = () => {
          try {
            muat(Penyimpan.baca(data.isi))
          } catch {
            pilih.textContent = 'Salinan rusak'
          }
        }
        const tanggal = document.createElement('small')
        tanggal.textContent = new Date(data.waktu).toLocaleDateString('id-ID')
        const hapus = document.createElement('button')
        hapus.textContent = 'Hapus'
        hapus.onclick = () => {
          if (
            confirm(
              'Hapus salinan ini dari riwayat lokal? Berkas unduhan tetap tersimpan.',
            )
          )
            daftar((tabel) => tabel.delete(data.nama))
        }
        baris.append(pilih, tanggal, hapus)
        wadah.append(baris)
      }
    } catch {
      wadah.textContent = 'Riwayat lokal tidak tersedia di peramban ini.'
    }
  }
  daftar()
}

export function proyekKosong() {
  const proyek = proyekBaru()
  proyek.nama = 'Proyek baru'
  proyek.gerakan = [
    {
      nama: 'Gerakan 1',
      bingkai: [{ sudut: [...robot.diam], wajah: 'Netral', durasi: 500 }],
    },
  ]
  return proyek
}
