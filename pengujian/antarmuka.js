import { chromium } from 'playwright'
import { pathToFileURL as alamat } from 'node:url'
import tegas from 'node:assert/strict'
const peramban = await chromium.launch({
  channel: process.env.PERAMBAN || 'msedge',
  args: ['--enable-unsafe-swiftshader'],
})
const halaman = await peramban.newPage({
  viewport: { width: 1440, height: 900 },
})
const galat = []
halaman.on('pageerror', (e) => {
  console.error(e)
  galat.push(e.message)
})
halaman.on('console', (p) => {
  if (p.type() === 'error') console.log(p.text().slice(0, 150))
})
halaman.setDefaultTimeout(16000)
const klik = (aksi) =>
  halaman
    .locator('[data-aksi="' + aksi + '"]:visible')
    .first()
    .click()
const foto = async (nama) => {
  await halaman.waitForTimeout(500)
  await halaman.screenshot({ path: 'dokumentasi/' + nama + '.png' })
}
try {
  await halaman.goto(alamat('rilis/Robot-Studio.html').href)
  await halaman.waitForSelector('#panggung canvas')
  await halaman.waitForSelector('#panggung .pesan-model', { state: 'detached' })
  await foto('gerak')
  await halaman.locator('[data-urut="2"]').click()
  await klik('kurva')
  await foto('kurva')
  await halaman
    .getByRole('button', { name: 'Tampilan robot', exact: true })
    .click()
  await halaman.locator('[name=selubung]').selectOption('tembus')
  await foto('selubung')
  await halaman.locator('[name=selubung]').selectOption('utuh')
  await halaman
    .getByRole('button', { name: 'Tampilan robot', exact: true })
    .click()
  await halaman.getByRole('button', { name: 'Simulasi fisika' }).click()
  await foto('simulasi')
  await halaman.getByRole('button', { name: 'Simulasi fisika' }).click()
  await halaman.locator('[data-urut="0"]').click()
  await klik('ekspor')
  await foto('ekspor')
  await halaman.keyboard.press('Escape')
  await klik('wajah')
  await foto('wajah')
  await klik('gerak')
  await klik('kurva')
  await halaman.setViewportSize({ width: 390, height: 844 })
  await foto('ponsel')
  await halaman.setViewportSize({ width: 1440, height: 900 })
  const jumlah = () => halaman.locator('[data-urut]').count()
  const awal = await jumlah()
  tegas.equal(awal, 8)
  await halaman.keyboard.press('Control+Enter')
  tegas.equal(await jumlah(), 9)
  await halaman.keyboard.press('Control+z')
  tegas.equal(await jumlah(), 8)
  await halaman.keyboard.press('Control+y')
  tegas.equal(await jumlah(), 9)
  const janji = halaman.waitForEvent('download')
  await klik('simpan')
  const unduhan = await janji
  tegas.match(unduhan.suggestedFilename(), /\.robotstudio$/)
  await halaman.waitForTimeout(1100)
  await klik('berkas')
  await klik('pusat')
  await halaman.waitForSelector('.pusat article')
  await foto('proyek')
  halaman.on('dialog', (dialog) => dialog.accept())
  await halaman.getByText('Proyek kosong', { exact: true }).click()
  tegas.equal(await jumlah(), 1)
  await klik('berkas')
  await klik('pusat')
  await halaman.locator('.pusat article button').first().click()
  tegas.equal(await jumlah(), 9)
  await halaman.waitForTimeout(550)
  await halaman.reload()
  await halaman.waitForSelector('[data-urut]')
  tegas.equal(await jumlah(), 9)
  tegas.deepEqual(galat, [])
  console.log('Tampilan, ekspor, riwayat, unduhan dan pemulihan lulus.')
} finally {
  await peramban.close()
}
