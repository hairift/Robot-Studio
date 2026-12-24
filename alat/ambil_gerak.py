"""Perbarui tabel gerak dari servo_controller.cc milik Mr Great v1.1."""
import json
import re
import sys
from pathlib import Path

sumber = Path(sys.argv[1]).read_text(encoding="utf8")
nilai = dict(re.findall(r"#define\s+([HA]_\w+)\s+(\d+)", sumber))
nama = """Netral|Senang|Tertawa|Lucu|Sedih|Marah|Menangis|Penuh cinta|Malu|Terkejut|Kaget|Berpikir|Mengedip|Keren|Santai|Nikmat|Cium|Percaya diri|Mengantuk|Konyol|Bingung|Geleng kepala|Lihat kanan|Lihat kiri|Lihat depan|Lambai kanan|Angkat kanan|Luruskan kanan|Turunkan kanan|Lambai kiri|Angkat kiri|Luruskan kiri|Turunkan kiri|Lambai bersama|Angkat keduanya|Luruskan keduanya|Menari|Salam|Hormat|Tepuk tangan|Menyapa|Sapaan awal|Bicara ke kiri|Bicara ke kanan|Mencari ke kiri|Mencari ke kanan|Atur ulang""".split("|")
ekspresi = "Netral Senang Senang Kedip Sedih Marah Sedih Cinta Sapa Kagum Kaget Fokus Kedip Fokus Netral Senang Cinta Sapa Tidur Kedip Bingung".split()
hasil = []
for i, (judul, data) in enumerate(zip(nama, re.findall(
        r"ServoStep (?:SEQ|MOVE)_\w+\[\] = \{(.*?)\};", sumber, re.S), strict=True)):
    posisi = [90, 10, 10]
    langkah = []
    for baris in re.findall(r"\{([^{}]+)\}", data):
        *sudut, durasi = [x.strip() for x in baris.split(",")]
        posisi = [posisi[j] if x == "KEEP" else int(nilai.get(x, x)) for j, x in enumerate(sudut)]
        langkah.append([*posisi, int(durasi)])
    hasil.append([judul, ekspresi[i] if i < len(ekspresi) else "Sapa", langkah])
Path("sumber/gerak.json").write_text(json.dumps(hasil, indent=2)+"\n", encoding="utf8")
