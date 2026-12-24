import { test } from 'node:test'
import tegas from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { Simulasi } from '../sumber/simulasi.js'
import { robot } from '../sumber/robot.js'

const poros = [
  new Vector3(0, 0.2497, 0),
  new Vector3(-0.06, 0.2201, 0.0005),
  new Vector3(0.06, 0.2201, 0.0005),
]

test('Servo bergerak bertahap menuju sudut tujuan dan kaki tetap menapak', () => {
  const simulasi = new Simulasi(poros, robot.diam, robot.diam)
  const model = new Group()
  const tujuan = [140, 130, 80]
  const awal = simulasi.jalankan(1 / 60, tujuan, model)
  awal.forEach((nilai, i) =>
    tegas.ok(nilai > robot.diam[i] && nilai - robot.diam[i] <= 320 / 60 + 0.1),
  )
  let akhir
  for (let i = 0; i < 60; i++) akhir = simulasi.jalankan(1 / 60, tujuan, model)
  akhir.forEach((nilai, i) => tegas.ok(Math.abs(nilai - tujuan[i]) < 0.1))
  tegas.ok(Math.abs(model.position.y) < 0.001)
})

test('Dorongan cukup kuat membuat badan kehilangan keseimbangan', () => {
  const simulasi = new Simulasi(poros, robot.diam, robot.diam)
  const model = new Group()
  simulasi.dorong()
  for (let i = 0; i < 60; i++) simulasi.jalankan(1 / 60, robot.diam, model)
  tegas.ok(Math.abs(model.rotation.x) > 1)
})
