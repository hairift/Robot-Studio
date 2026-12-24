import {
  readFileSync as baca,
  writeFileSync as tulis,
  mkdirSync as buat,
} from 'node:fs'
import { gzipSync as padatkan } from 'node:zlib'

buat('rilis', { recursive: true })
const teks = (nama) => baca(nama, 'utf8')
const model =
  'data:model/gltf-binary;base64,' +
  baca('dist/mr-great.glb').toString('base64')
const halaman = teks('dist/index.html')
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
    (_, jalur) => '<style>' + teks('dist/' + jalur) + '</style>',
  )
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, jalur) => {
      const kode = teks('dist/' + jalur)
        .replaceAll('./mr-great.glb', model)
        .replace(/<\/script/gi, '<\\/script')
      return '<script type="module">' + kode + '</script>'
    },
  )
  .replace(
    '</body>',
    () =>
      '<template id="lisensi">' +
      (teks('LICENSE') + '\n' + teks('NOTICE'))
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;') +
      '</template></body>',
  )
if (!halaman.includes(model) || halaman.includes('./assets/'))
  throw Error('Paket belum mandiri.')
tulis('rilis/Robot-Studio.html', halaman)
tulis('rilis/aplikasi.gz', padatkan(halaman))
