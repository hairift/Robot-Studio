package main

import (
	"bytes"
	"compress/gzip"
	_ "embed"
	"io"
	"os"
	"path/filepath"
	"syscall"
	"unsafe"
)

//go:embed aplikasi.gz
var aplikasi []byte

func jalankan() error {
	dasar, galat := os.UserCacheDir()
	if galat != nil {
		return galat
	}
	folder := filepath.Join(dasar, "Robot Studio")
	if galat = os.MkdirAll(folder, 0700); galat != nil {
		return galat
	}
	tujuan := filepath.Join(folder, "Robot-Studio.html")
	aliran, galat := gzip.NewReader(bytes.NewReader(aplikasi))
	if galat != nil {
		return galat
	}
	defer aliran.Close()
	berkas, galat := os.CreateTemp(folder, "rilis-*.tmp")
	if galat != nil {
		return galat
	}
	defer os.Remove(berkas.Name())
	_, galat = io.Copy(berkas, aliran)
	tutup := berkas.Close()
	if galat != nil {
		return galat
	}
	if tutup != nil {
		return tutup
	}
	if galat = os.Rename(berkas.Name(), tujuan); galat != nil {
		return galat
	}
	alamat, galat := syscall.UTF16PtrFromString(tujuan)
	if galat != nil {
		return galat
	}
	hasil, _, galat := syscall.NewLazyDLL("shell32.dll").NewProc("ShellExecuteW").Call(0, 0, uintptr(unsafe.Pointer(alamat)), 0, 0, 1)
	if hasil <= 32 {
		return galat
	}
	return nil
}

func main() {
	if galat := jalankan(); galat != nil {
		pesan, _ := syscall.UTF16PtrFromString("Gagal membuka Robot Studio. " + galat.Error())
		syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(pesan)), 0, 16)
	}
}
