"""Buat paket Windows dan Debian dari keluaran portabel."""
import hashlib
import io
import os
from pathlib import Path
import shutil
import subprocess
import tarfile
import zipfile

folder = Path("rilis")
halaman = folder / "Robot-Studio.html"
versi = "1.1.0"
peluncur = folder / "peluncur_windows.go"
shutil.copy("alat/peluncur_windows.go", peluncur)
subprocess.run(["go", "build", "-trimpath", "-ldflags=-s -w -H=windowsgui",
                "-o", "Robot-Studio.exe", peluncur.name], cwd=folder, check=True,
               env={**os.environ, "GOOS": "windows", "GOARCH": "amd64", "CGO_ENABLED": "0"})

contoh = folder / "Robot-Studio-Arduino.zip"
with zipfile.ZipFile(contoh,"w",zipfile.ZIP_DEFLATED) as tujuan:
    for jalur in Path("arduino").glob("*/*.ino"):
        tujuan.write(jalur)
    for nama in ["LICENSE","NOTICE","dokumentasi/arduino.md","dokumentasi/delapan.png","dokumentasi/perangkat.md","dokumentasi/proyek.png","dokumentasi/ekspor.png","dokumentasi/wajah.md","dokumentasi/wajah.png"]:
        tujuan.write(nama)

arsip = folder / f"Robot-Studio-v{versi}-windows-x64.zip"
with zipfile.ZipFile(arsip, "w", zipfile.ZIP_DEFLATED) as tujuan:
    tujuan.write(folder / "Robot-Studio.exe", "Robot-Studio.exe")
    for nama in ["LICENSE", "NOTICE", "README.md"]:
        tujuan.write(nama)
    for jalur in Path("arduino").glob("*/*.ino"):
        tujuan.write(jalur)
    for jalur in Path("dokumentasi").glob("*"):
        if jalur.is_file():
            tujuan.write(jalur)


def bundel(daftar):
    memori = io.BytesIO()
    with tarfile.open(fileobj=memori, mode="w:gz", format=tarfile.GNU_FORMAT) as arsip_tar:
        for nama, data, izin in daftar:
            informasi = tarfile.TarInfo("./" + nama)
            informasi.mode = izin
            informasi.size = len(data)
            arsip_tar.addfile(informasi, io.BytesIO(data))
    return memori.getvalue()


kendali = f"""Package: robot-studio
Version: {versi}
Architecture: all
Maintainer: Muhammad Arif Triyana <hairift@users.noreply.github.com>
Section: education
Priority: optional
Depends: xdg-utils
Homepage: https://github.com/hairift/Robot-Studio
Description: Penyunting gerakan dan ekspresi robot Mr Great
 Memerlukan peramban grafis dengan WebGL 2.
"""
pintasan = """[Desktop Entry]
Name=Robot Studio
Type=Application
Exec=robot-studio
Terminal=false
Categories=Education;Graphics;
Icon=applications-engineering
"""
isi = bundel([
    ("usr/share/robot-studio/index.html", halaman.read_bytes(), 0o644),
    ("usr/bin/robot-studio", b'#!/bin/sh\nexec xdg-open /usr/share/robot-studio/index.html\n', 0o755),
    ("usr/share/applications/robot-studio.desktop", pintasan.encode(), 0o644),
    ("usr/share/doc/robot-studio/copyright", Path("LICENSE").read_bytes()+Path("NOTICE").read_bytes(), 0o644)
])
debian = folder / f"robot-studio_{versi}_all.deb"
with debian.open("wb") as berkas:
    berkas.write(b"!<arch>\n")
    for nama, data in [("debian-binary", b"2.0\n"),
                       ("control.tar.gz", bundel([("control", kendali.encode(), 0o644)])),
                       ("data.tar.gz", isi)]:
        berkas.write(f"{nama:<16}{0:<12}{0:<6}{0:<6}{100644:<8}{len(data):<10}\x60\n".encode())
        berkas.write(data)
        if len(data) % 2:
            berkas.write(b"\n")
with (folder / "SHA256SUMS.txt").open("w", encoding="utf8", newline="\n") as daftar:
    for jalur in [halaman, folder / "Robot-Studio.exe", arsip, debian, contoh, Path("arduino/MrGreat/MrGreat.ino"), Path("arduino/DelapanServo/DelapanServo.ino")]:
        daftar.write(hashlib.sha256(jalur.read_bytes()).hexdigest()+"  "+jalur.name+"\n")
