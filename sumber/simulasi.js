import {
  Body,
  Box,
  HingeConstraint,
  Plane,
  Vec3,
  World,
  Quaternion,
} from 'cannon-es'

// Satuan meter, kilogram, detik. Bentuk tumbukan disederhanakan dari
// dimensi Draft 6. Massa dan gesekan adalah taksiran untuk pratinjau.
const radian = Math.PI / 180
const langkah = 1 / 180
const laju = 320 * radian
const vektor = (x, y, z) => new Vec3(x, y, z)

export class Simulasi {
  constructor(poros, sudut, diam) {
    this.diam = diam
    this.sisa = 0
    this.dunia = new World({ gravity: vektor(0, -9.81, 0) })
    this.dunia.solver.iterations = 24
    this.dunia.defaultContactMaterial.friction = 0.68
    this.dunia.defaultContactMaterial.restitution = 0.01
    const lantai = new Body({ shape: new Plane(), collisionFilterGroup: 1 })
    lantai.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
    this.dunia.addBody(lantai)

    this.pusat = vektor(0, 0.15, 0)
    this.badan = this.bagian(0.36, this.pusat.clone())
    this.badan.addShape(
      new Box(vektor(0.044, 0.074, 0.044)),
      vektor(0, 0.024, 0),
    )
    for (const sisi of [-1, 1]) {
      this.badan.addShape(
        new Box(vektor(0.022, 0.057, 0.021)),
        vektor(0.041 * sisi, -0.06, 0),
      )
      this.badan.addShape(
        new Box(vektor(0.025, 0.021, 0.042)),
        vektor(0.048 * sisi, -0.129, 0.008),
      )
    }
    this.engsel = poros.map((titik, i) => {
      const pangkal = vektor(titik.x, titik.y, titik.z)
      const sumbu = i === 0 ? vektor(0, 1, 0) : vektor(-1, 0, 0)
      const selisih =
        i === 0
          ? vektor(0, 0.052, 0)
          : vektor(i === 1 ? -0.008 : 0.008, -0.052, 0.004)
      const putaran = new Quaternion().setFromAxisAngle(
        sumbu,
        (sudut[i] - diam[i]) * radian,
      )
      const ruas = this.bagian(
        i === 0 ? 0.15 : 0.043,
        pangkal.vadd(putaran.vmult(selisih)),
      )
      ruas.quaternion.copy(putaran)
      ruas.addShape(
        new Box(
          i === 0 ? vektor(0.06, 0.05, 0.048) : vektor(0.017, 0.068, 0.02),
        ),
      )
      const sambungan = new HingeConstraint(this.badan, ruas, {
        pivotA: pangkal.vsub(this.pusat),
        pivotB: selisih.negate(),
        axisA: sumbu,
        axisB: sumbu,
        collideConnected: false,
      })
      sambungan.enableMotor()
      sambungan.setMotorMaxForce(0.16)
      this.dunia.addConstraint(sambungan)
      return { ruas, sambungan, sumbu }
    })
  }

  bagian(massa, posisi) {
    const benda = new Body({
      mass: massa,
      position: posisi,
      angularDamping: 0.42,
      collisionFilterGroup: 2,
      collisionFilterMask: 1,
    })
    this.dunia.addBody(benda)
    return benda
  }

  ukur({ ruas, sumbu }) {
    const relatif = this.badan.quaternion.conjugate().mult(ruas.quaternion)
    const sinus =
      relatif.x * sumbu.x + relatif.y * sumbu.y + relatif.z * sumbu.z
    const sudut = 2 * Math.atan2(sinus, relatif.w)
    return Math.atan2(Math.sin(sudut), Math.cos(sudut))
  }

  jalankan(detik, tujuan, model) {
    this.sisa += Math.min(detik, 0.1)
    while (this.sisa >= langkah) {
      this.engsel.forEach((engsel, i) => {
        const galat = (tujuan[i] - this.diam[i]) * radian - this.ukur(engsel)
        // Motor Cannon memakai kecepatan badan relatif terhadap ruas.
        engsel.sambungan.setMotorSpeed(
          -Math.max(-laju, Math.min(laju, galat * 50)),
        )
      })
      this.dunia.step(langkah)
      this.sisa -= langkah
    }
    model.position.copy(
      this.badan.position.vsub(this.badan.quaternion.vmult(this.pusat)),
    )
    model.quaternion.copy(this.badan.quaternion)
    return this.engsel.map(
      (engsel, i) => this.ukur(engsel) / radian + this.diam[i],
    )
  }

  dorong() {
    this.badan.applyImpulse(vektor(0.05, 0, -0.25), vektor(0, 0.1, 0))
  }
}
