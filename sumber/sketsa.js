import { robot } from './robot.js'

export const kanal = ['R1', 'R2', 'L1', 'L2', 'R4', 'R3', 'L3', 'L4']
export const papan = {
  utama: { nama: 'Mr Great · ESP32-S3', pin: robot.pin, layar: [10, 9] },
  mini: {
    nama: 'Delapan servo · S2 Mini',
    pin: [1, 2, 4, 6, 8, 10, 13, 14],
    layar: [33, 35],
  },
  versi1: {
    nama: 'Delapan servo · V1',
    pin: [15, 2, 23, 19, 4, 16, 17, 18],
    layar: [21, 22],
  },
  versi2: {
    nama: 'Delapan servo · V2',
    pin: [4, 5, 6, 7, 15, 16, 17, 18],
    layar: [8, 9],
  },
  versi3: {
    nama: 'Delapan servo · V3',
    pin: [4, 5, 6, 7, 10, 11, 12, 13],
    layar: [8, 9],
  },
}

// SSD1306 menyusun delapan piksel vertikal dalam satu byte.
export function halamanLayar(gambar) {
  if (gambar.length !== 8192) throw Error('Ukuran gambar tidak sesuai.')
  return Array.from({ length: 1024 }, (_, i) => {
    const awal = (i >> 7) * 1024 + (i % 128)
    let nilai = 0
    for (let j = 0; j < 8; j++) nilai |= gambar[awal + j * 128] << j
    return nilai
  })
}

export function buatSketsa(
  gerak,
  wajah,
  kunci = 'utama',
  pin = papan[kunci].pin,
  layar = papan[kunci].layar,
) {
  const tiga = kunci === 'utama'
  const jumlah = tiga ? 3 : 8
  const semua = [...pin, ...layar]
  if (
    pin.length !== jumlah ||
    layar.length !== 2 ||
    semua.some((n) => !Number.isInteger(n) || n < 0 || n > 48) ||
    new Set(semua).size !== semua.length
  )
    throw Error('Periksa jumlah GPIO. Setiap pin harus unik dan bernilai 0–48.')
  const dipakai = []
  const baris = gerak.bingkai.map((b, i) => {
    const sudut = tiga ? b.sudut : (b.kaki ?? Array(8).fill(90))
    if (
      !sudut ||
      sudut.length !== jumlah ||
      sudut.some((n, j) => {
        const [min, maks] = tiga ? robot.batas[j] : [0, 180]
        return !Number.isInteger(n) || n < min || n > maks
      })
    )
      throw Error(
        'Atur sudut pada bingkai ' + (i + 1) + ' di panel Delapan servo.',
      )
    if (!Number.isInteger(b.durasi) || b.durasi < 1 || b.durasi > 60000)
      throw Error('Durasi tidak sah.')
    const ekspresi = wajah.find((w) => w.nama === b.wajah)
    if (b.wajah && !ekspresi)
      throw Error('Pilih ulang wajah pada bingkai ' + (i + 1) + '.')
    if (ekspresi && !dipakai.includes(ekspresi)) dipakai.push(ekspresi)
    return (
      '  {{' +
      sudut.join(', ') +
      '}, ' +
      b.durasi +
      ', ' +
      dipakai.indexOf(ekspresi) +
      ', ' +
      (b.modus === 'sekali' ? 1 : b.modus === 'balik' ? 2 : 0) +
      '}'
    )
  })
  const gambar = dipakai.flatMap((w) => w.bingkai)
  let awal = 0
  const daftar = dipakai.map((w) => {
    const data = '  {' + [awal, w.bingkai.length, w.fps].join(', ') + '}'
    awal += w.bingkai.length
    return data
  })
  const data = gambar.map((g) => {
    const byte = halamanLayar(g)
    return (
      '  {\n' +
      Array.from(
        { length: 32 },
        (_, i) => '    ' + byte.slice(i * 32, i * 32 + 32).join(','),
      ).join(',\n') +
      '\n  }'
    )
  })
  return `// Robot Studio · ${papan[kunci].nama} · Arduino-ESP32 3.x
// Periksa pin, arah dan batas mekanis. Kirim G untuk mulai, X untuk melepas servo.
// Urutan: ${(tiga ? robot.sendi : kanal).join(', ')}
#include <Arduino.h>
#include <Wire.h>

constexpr int jumlah = ${jumlah};
constexpr uint8_t pinServo[jumlah] = {${pin.join(', ')}};
constexpr bool terbalik[jumlah] = {${tiga ? 'false, false, true' : 'false'}};
constexpr int pinData = ${layar[0]}, pinJam = ${layar[1]};
constexpr uint8_t alamat = 0x3C;
constexpr int pulsaMin = 500, pulsaMaks = 2500;
int posisi[jumlah] = {${(tiga ? robot.diam : Array(8).fill(90)).join(', ')}};

struct Pose { uint8_t sudut[jumlah]; uint16_t durasi; int16_t wajah; uint8_t modus; };
struct Ekspresi { uint16_t awal; uint8_t banyak, laju; };
const Pose urutan[] = {
${baris.join(',\n')}
};
const Ekspresi pustaka[] = {
${daftar.join(',\n') || '  {0, 1, 1}'}
};
const uint8_t gambar[][1024] PROGMEM = {
${data.join(',\n') || '  {0}'}
};

bool layar = false, aktif = false, berjalan = false;
size_t nomor = 0;
int asal[jumlah], wajah = -1, terakhir = -1, modus = 0;
uint32_t mulai, mulaiWajah, durasi;

bool kirim(uint8_t jenis, const uint8_t *isi, size_t banyak) {
  Wire.beginTransmission(alamat);
  Wire.write(jenis);
  Wire.write(isi, banyak);
  return Wire.endTransmission() == 0;
}

void tampilkan(uint32_t kini) {
  if (!layar || wajah < 0) return;
  const Ekspresi &w = pustaka[wajah];
  uint32_t tahap = ((uint64_t)(kini - mulaiWajah) * w.laju) / 1000;
  int i = tahap % w.banyak;
  if (modus == 1 && tahap >= w.banyak) i = w.banyak - 1;
  if (modus == 2 && w.banyak > 1) {
    int rentang = 2 * (w.banyak - 1);
    i = tahap % rentang;
    if (i >= w.banyak) i = rentang - i;
  }
  i += w.awal;
  if (terakhir == i) return;
  terakhir = i;
  const uint8_t area[] = {0x21,0,127,0x22,0,7};
  layar = kirim(0, area, sizeof(area));
  for (int j = 0; layar && j < 1024; j += 16)
    layar = kirim(0x40, gambar[i] + j, 16);
}

void tulis(int i) {
  int sudut = terbalik[i] ? 180 - posisi[i] : posisi[i];
  int pulsa = map(sudut, 0, 180, pulsaMin, pulsaMaks);
  ledcWrite(pinServo[i], (pulsa * 4096UL + 10000) / 20000);
}

void lepas() {
  berjalan = false;
  if (aktif) for (int i = 0; i < jumlah; i++) ledcDetach(pinServo[i]);
  aktif = false;
}

void siapkanPose() {
  const Pose &p = urutan[nomor];
  mulai = millis();
  durasi = p.durasi;
  for (int i = 0; i < jumlah; i++) {
    asal[i] = posisi[i];
    uint32_t batas = (abs(asal[i] - p.sudut[i]) * 1000UL + 319) / 320;
    if (batas > durasi) durasi = batas;
  }
  if (p.wajah >= 0 && (wajah != p.wajah || modus != p.modus || nomor == 0)) {
    wajah = p.wajah;
    modus = p.modus;
    mulaiWajah = mulai;
  }
}

void putar() {
  if (!aktif) {
    for (int i = 0; i < jumlah; i++) {
      if (!ledcAttach(pinServo[i], 50, 12)) {
        for (int j = 0; j < i; j++) ledcDetach(pinServo[j]);
        Serial.println("Gagal mengaktifkan servo. Periksa papan dan pin.");
        return;
      }
      tulis(i);
    }
  }
  aktif = berjalan = true;
  nomor = 0;
  siapkanPose();
}

void setup() {
  Serial.begin(115200);
  const uint8_t perintah[] = {0xAE,0xD5,0x80,0xA8,63,0xD3,0,0x40,0x8D,0x14,0x20,0,0xA1,0xC8,0xDA,0x12,0x81,0x7F,0xD9,0xF1,0xDB,0x40,0xA4,0xA6,0xAF};
  layar = Wire.begin(pinData, pinJam, 400000) && kirim(0, perintah, sizeof(perintah));
  Serial.println("G untuk putar, X untuk lepas.");
}

void loop() {
  while (Serial.available()) {
    int perintah = Serial.read();
    if (perintah == 'G' || perintah == 'g') putar();
    if (perintah == 'X' || perintah == 'x') lepas();
  }
  if (berjalan) {
    const Pose &p = urutan[nomor];
    uint32_t waktu = millis() - mulai;
    if (waktu > durasi) waktu = durasi;
    for (int i = 0; i < jumlah; i++) {
      posisi[i] = asal[i] + (p.sudut[i] - asal[i]) * (int32_t)waktu / (int32_t)durasi;
      tulis(i);
    }
    if (waktu == durasi) {
      if (++nomor < sizeof(urutan) / sizeof(urutan[0])) siapkanPose();
      else berjalan = false;
    }
  }
  tampilkan(millis());
  delay(5);
}
`
}
