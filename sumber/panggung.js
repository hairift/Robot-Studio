import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { robot } from './robot.js'
import { PanelPanggung } from './panel-panggung.js'
import { Simulasi } from './simulasi.js'

const awal = {
  selubung: 'utuh',
  aksen: '#135fdf',
  kisi: true,
  busur: false,
  tas: true,
  tutup: true,
}
const keRadian = Math.PI / 180

export class Panggung {
  constructor(elemen, studio, kecil = false) {
    Object.assign(this, {
      elemen,
      studio,
      kecil,
      arahan: -1,
      sudut: robot.diam,
      kotor: true,
    })
    elemen.classList.add('ruang-model')
    this.pesan = document.createElement('div')
    this.pesan.className = 'pesan-model'
    this.pesan.textContent = 'Memuat model ' + robot.nama + '…'
    elemen.append(this.pesan)
    this.siapkan().catch((galat) => {
      console.error(galat)
      this.pesan.textContent =
        'Model gagal dimuat. Periksa dukungan WebGL 2 dan berkas model.'
    })
  }

  async siapkan() {
    const pelukis = (this.pelukis = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
    }))
    pelukis.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    pelukis.shadowMap.enabled = !this.kecil
    pelukis.shadowMap.type = T.PCFShadowMap
    const kanvas = pelukis.domElement
    kanvas.className = 'kanvas-model'
    kanvas.ariaLabel = 'Model 3D ' + robot.nama
    this.elemen.prepend(kanvas)
    this.adegan = new T.Scene()
    this.kamera = new T.PerspectiveCamera(30, 1, 0.004, 8)
    this.kendali = new OrbitControls(this.kamera, kanvas)
    this.kendali.minDistance = 0.065
    this.kendali.maxDistance = 2.4
    this.kendali.maxPolarAngle = Math.PI * 0.9
    this.kendali.addEventListener('change', () => {
      this.kotor = true
      const jarak = this.kendali.getDistance()
      this.adegan.fog.near = jarak + 0.12
      this.adegan.fog.far = jarak + 0.7
    })
    this.terangi()
    this.pengamat = new ResizeObserver(() => this.ukur())
    this.pengamat.observe(this.elemen)
    this.ukur()
    this.ulangKamera()
    if (!this.kecil) this.panel = new PanelPanggung(this)
    const { scene: model } = await new GLTFLoader().loadAsync(robot.model)
    if (this.dihapus) return
    this.model = model
    this.adegan.add(model)
    this.sendi = ['Kepala', 'Kanan', 'Kiri'].map((nama) =>
      model.getObjectByName(nama),
    )
    this.bahan = []
    this.tas = model.getObjectByName('Bagian_Badan_Belakang')
    this.tutup = model.getObjectByName('Bagian_Kepalabelakangatas')
    this.model.traverse((objek) => {
      if (!objek.isMesh) return
      objek.castShadow = objek.receiveShadow = true
      const bahan = (objek.material = objek.material.clone())
      bahan.roughness = Math.max(0.32, bahan.roughness)
      bahan.fog = false
      this.bahan.push({
        bahan,
        warna: bahan.color.clone(),
        objek,
        indeks: this.sendi.findIndex((s) => s.getObjectById(objek.id)),
      })
    })
    this.buatLayar()
    this.tampilkan()
    this.pesan.remove()
    if (!this.kecil) this.interaksi(kanvas)
    this.kotor = true
    this.pelukis.setAnimationLoop((waktu) => this.lukis(waktu))
  }

  terangi() {
    const utama = new T.DirectionalLight(0xfff9ef, 1.83)
    utama.position.set(-0.42, 0.79, 0.65)
    utama.castShadow = true
    Object.assign(utama.shadow.camera, {
      left: -0.55,
      right: 0.55,
      top: 0.55,
      bottom: -0.55,
      near: 0.01,
      far: 2.5,
    })
    utama.shadow.mapSize.set(1024, 1024)
    utama.shadow.bias = -0.00015
    utama.shadow.normalBias = 0.0007
    utama.shadow.radius = 4
    const tepi = new T.DirectionalLight(0xcbe7ff, 2)
    tepi.position.set(1, 1, -1)
    const lantai = new T.Mesh(
      new T.PlaneGeometry(4, 4),
      new T.ShadowMaterial({ color: 0x153a58, opacity: 0.22 }),
    )
    lantai.rotation.x = -Math.PI / 2
    lantai.receiveShadow = true
    const kisi = (this.kisi = new T.GridHelper(4, 80, 0x91afc4, 0xabc2d3))
    kisi.material.transparent = true
    kisi.material.opacity = 0.52
    kisi.material.depthWrite = false
    kisi.position.y = -0.002
    this.adegan.fog = new T.Fog(0xe7f0f8, 0.81, 1.54)
    this.adegan.add(
      new T.HemisphereLight(0xffffff, 0xc1d6ff, 1.63),
      utama,
      tepi,
      lantai,
      kisi,
    )
  }

  buatLayar() {
    const tekstur = (this.tekstur = new T.DataTexture(
      new Uint8Array(128 * 64 * 4),
      128,
      64,
    ))
    tekstur.flipY = true
    tekstur.colorSpace = T.SRGBColorSpace
    const layar = new T.Mesh(
      new T.PlaneGeometry(0.026, 0.013),
      new T.MeshBasicMaterial({ map: tekstur, fog: false }),
    )
    layar.position.set(0, 0.205, 0.0355)
    this.model.add(layar)
  }

  nyalakan(waktu) {
    const wajah = this.wajah
    const banyak = wajah?.bingkai.length ?? 1
    const urutan = Math.max(
      0,
      Math.floor(((waktu - (this.mulai ?? waktu)) * (wajah?.fps ?? 6)) / 1000),
    )
    let i = urutan % banyak
    if (this.modus === 'sekali') i = Math.min(urutan, banyak - 1)
    if (this.modus === 'balik' && banyak > 1)
      i = banyak - 1 - Math.abs((urutan % (2 * banyak - 2)) - (banyak - 1))
    if (this.nomor === i && !this.segarkan) return
    const data = this.tekstur.image.data
    const gambar = wajah?.bingkai[i]
    for (let p = 0; p < 8192; p++) {
      const aktif = gambar?.[p]
      data[p * 4] = aktif ? 77 : 2
      data[p * 4 + 1] = aktif ? 249 : 12
      data[p * 4 + 2] = aktif ? 255 : 18
      data[p * 4 + 3] = 255
    }
    this.tekstur.needsUpdate = true
    this.nomor = i
    this.segarkan = false
    this.kotor = true
  }

  tampilkan() {
    if (!this.model) return
    this.pilihan = this.studio.proyek?.pengaturan?.tampilan
    const nilai = { ...awal, ...this.pilihan }
    this.panel?.isi(nilai)
    this.kisi.visible = nilai.kisi && !this.kecil
    const dalam = this.model.getObjectByName('Dalam')
    for (const { objek, bahan, warna } of this.bahan) {
      const luar = !dalam.getObjectById(objek.id)
      const selubung =
        luar &&
        !/Bot|Graphite|Metal|malam/.test(bahan.name) &&
        !/speaker|MAX98357/.test(objek.name)
      bahan.wireframe = selubung && nilai.selubung === 'rangka'
      bahan.transparent = selubung && nilai.selubung === 'tembus'
      bahan.depthWrite = !bahan.transparent
      bahan.opacity = bahan.transparent ? 0.2 : 1
      objek.visible = !(selubung && nilai.selubung === 'terbuka')
      objek.castShadow = !bahan.transparent
      if (
        /Sarung|Biru\.|Bot/.test(bahan.name) &&
        /^#[\da-f]{6}$/i.test(nilai.aksen) &&
        nilai.aksen !== awal.aksen
      )
        bahan.color.set(nilai.aksen)
      else bahan.color.copy(warna)
      bahan.needsUpdate = true
    }
    if (this.tas) this.tas.visible = Boolean(nilai.tas)
    if (this.tutup) this.tutup.visible = Boolean(nilai.tutup)
    this.kotor = true
  }

  ukur() {
    const { clientWidth: lebar, clientHeight: tinggi } = this.elemen
    if (!lebar || !tinggi) return
    this.pelukis.setSize(lebar, tinggi, false)
    this.kamera.aspect = lebar / tinggi
    this.kamera.updateProjectionMatrix()
    this.kotor = true
  }

  ulangKamera() {
    if (!this.kendali) return
    this.kendali.target.set(0, this.kecil ? 0.205 : 0.179, 0)
    if (this.kecil) this.kamera.position.set(0, 0.21, 0.212)
    else this.kamera.position.set(0.272, 0.307, 0.767)
    this.kendali.update()
  }

  zoom(skala) {
    this.kamera.position
      .sub(this.kendali.target)
      .multiplyScalar(skala)
      .add(this.kendali.target)
    this.kendali.update()
  }

  async layarPenuh() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await this.elemen.requestFullscreen()
    } catch {
      this.studio.pesan('Layar penuh tidak tersedia')
    }
  }

  simulasikan() {
    if (!this.model) return
    if (!this.fisika) this.tegakkan()
    else {
      this.fisika = null
      this.model.position.set(0, 0, 0)
      this.model.quaternion.identity()
    }
    this.panel.tandai(Boolean(this.fisika))
    this.kotor = true
  }

  tegakkan() {
    this.fisika = new Simulasi(
      this.sendi.map((s) => s.position),
      this.sudut,
      robot.diam,
    )
  }

  perbarui(pose, wajah) {
    if (this.wajah !== wajah || this.modus !== pose.modus || !this.mulai)
      this.mulai = performance.now()
    this.wajah = wajah
    this.modus = pose.modus
    this.sudut = pose.sudut
    this.segarkan = this.kotor = true
    if (this.pilihan !== this.studio.proyek?.pengaturan?.tampilan)
      this.tampilkan()
  }

  lukis(waktu) {
    const detik = (waktu - (this.terakhir ?? waktu)) / 1000
    this.terakhir = waktu
    if (!this.elemen.clientWidth) return
    this.nyalakan(waktu)
    if (!this.kotor && !this.fisika && this.terpilih === this.studio.sendi)
      return
    this.terpilih = this.studio.sendi
    const sudut =
      this.fisika?.jalankan(detik, this.sudut, this.model) ?? this.sudut
    this.sendi.forEach((ruas, i) => {
      const putaran = (sudut[i] - robot.diam[i]) * keRadian
      if (i === 0) ruas.rotation.y = putaran
      else ruas.rotation.x = -putaran
    })
    const i =
      this.seret?.i ?? (this.arahan >= 0 ? this.arahan : this.studio.sendi)
    this.panel?.ukur(i, sudut[i])
    this.pelukis.render(this.adegan, this.kamera)
    this.kotor = false
  }

  simpanGambar() {
    this.pelukis.render(this.adegan, this.kamera)
    const unduh = document.createElement('a')
    unduh.download = 'mr-great.png'
    unduh.href = this.pelukis.domElement.toDataURL()
    unduh.click()
  }

  // Lengan Mr Great berporos tunggal. Pilih sudut yang paling mendekatkan
  // titik pegangan ke kursor setelah proyeksi kamera, dengan ketelitian 1°.
  raih(acara, kanvas) {
    const { i, pegangan, awal } = this.seret
    const [bawah, atas] = robot.batas[i]
    const kotak = kanvas.getBoundingClientRect()
    const x = acara.clientX - kotak.left
    const y = acara.clientY - kotak.top
    const titik = new T.Vector3()
    const sumbu = new T.Vector3(-1, 0, 0)
    let terbaik = awal
    let terdekat = Infinity
    for (let sudut = bawah; sudut <= atas; sudut++) {
      titik
        .copy(pegangan)
        .applyAxisAngle(sumbu, (sudut - robot.diam[i]) * keRadian)
        .add(this.sendi[i].position)
        .applyMatrix4(this.model.matrixWorld)
        .project(this.kamera)
      const dx = ((titik.x + 1) * kotak.width) / 2 - x
      const dy = ((1 - titik.y) * kotak.height) / 2 - y
      const jarak = dx * dx + dy * dy
      if (jarak < terdekat) {
        terbaik = sudut
        terdekat = jarak
      }
    }
    return terbaik
  }

  interaksi(kanvas) {
    const sinar = new T.Raycaster()
    const cari = (acara) => {
      const kotak = kanvas.getBoundingClientRect()
      sinar.setFromCamera(
        new T.Vector2(
          ((acara.clientX - kotak.left) / kotak.width) * 2 - 1,
          1 - ((acara.clientY - kotak.top) / kotak.height) * 2,
        ),
        this.kamera,
      )
      const sasaran = sinar.intersectObject(this.model).find(({ object }) => {
        for (let induk = object; induk; induk = induk.parent)
          if (!induk.visible) return false
        return true
      })
      const i = this.sendi.findIndex(
        (ruas) => sasaran && ruas.getObjectById(sasaran.object.id),
      )
      return { i, titik: sasaran?.point }
    }
    const sorot = (i) => {
      if (i === this.arahan) return
      this.arahan = i
      kanvas.style.cursor = i < 0 ? 'grab' : i === 0 ? 'ew-resize' : 'ns-resize'
      for (const { bahan, indeks } of this.bahan)
        bahan.emissive.set(i >= 0 && indeks === i ? 0x075e55 : 0)
      this.kotor = true
    }
    kanvas.addEventListener(
      'pointerdown',
      (acara) => {
        this.panel.pilihan.hidden = true
        if (acara.button !== 0 || !acara.isPrimary) return
        const { i, titik } = cari(acara)
        if (i < 0) return
        this.studio.pilihSendi(i)
        if (this.studio.terkunci) return
        acara.stopImmediatePropagation()
        kanvas.setPointerCapture(acara.pointerId)
        this.seret = {
          i,
          x: acara.clientX,
          y: acara.clientY,
          awal: this.studio.pose.sudut[i],
          pegangan: this.sendi[i].worldToLocal(titik),
        }
        sorot(i)
      },
      true,
    )
    kanvas.addEventListener('pointermove', (acara) => {
      if (!this.seret) {
        if (!acara.buttons) sorot(cari(acara).i)
        return
      }
      const { i, x, y, awal } = this.seret
      const delta = i === 0 ? acara.clientX - x : y - acara.clientY
      const kelipatan = acara.ctrlKey ? 5 : 1
      const sudut =
        acara.altKey && i !== 0
          ? this.raih(acara, kanvas)
          : awal + delta * (acara.shiftKey ? 0.14 : 0.72)
      this.seret.nilai = Math.round(sudut / kelipatan) * kelipatan
      this.studio.aturSudut(i, this.seret.nilai, false)
    })
    kanvas.addEventListener('pointerleave', () => {
      if (!this.seret) sorot(-1)
    })
    kanvas.addEventListener('lostpointercapture', () => {
      if (!this.seret) return
      const { i, nilai } = this.seret
      this.seret = null
      if (nilai !== undefined) this.studio.aturSudut(i, nilai, true)
      sorot(-1)
    })
  }

  hapus() {
    this.dihapus = true
    this.pengamat?.disconnect()
    this.kendali?.dispose()
    this.pelukis?.setAnimationLoop(null)
    this.adegan?.traverse((objek) => {
      objek.geometry?.dispose()
      objek.material?.map?.dispose()
      objek.material?.dispose()
    })
    this.pelukis?.dispose()
    this.elemen.replaceChildren()
  }
}
