import {
  createElement,
  Activity,
  Smile,
  ChevronDown,
  FolderOpen,
  CircleHelp,
  Save,
  Download,
  Plus,
  Search,
  Copy,
  Trash2,
  Pencil,
  LockKeyhole,
  FilePlus2,
  Hand,
  HandMetal,
  RotateCcw,
  Music2,
  ChevronsUp,
  ChevronsDown,
  MoveLeft,
  MoveRight,
  ScanFace,
  SlidersHorizontal,
  FlipHorizontal2,
  ClipboardPaste,
  Timer,
  Play,
  Pause,
  Repeat2,
  SkipBack,
  SkipForward,
  Undo2,
  Redo2,
  ChartSpline,
  ZoomIn,
  ZoomOut,
  Maximize,
  Square,
  Scissors,
  Ellipsis,
  Layers,
  PanelLeft,
  PanelRight,
  X,
  ChevronRight,
  BookOpen,
  Clapperboard,
  CirclePlay,
  Check,
} from 'lucide'

const ikon = {
  Activity,
  Smile,
  ChevronDown,
  FolderOpen,
  CircleHelp,
  Save,
  Download,
  Plus,
  Search,
  Copy,
  Trash2,
  Pencil,
  LockKeyhole,
  FilePlus2,
  Hand,
  HandMetal,
  RotateCcw,
  Music2,
  ChevronsUp,
  ChevronsDown,
  MoveLeft,
  MoveRight,
  ScanFace,
  SlidersHorizontal,
  FlipHorizontal2,
  ClipboardPaste,
  Timer,
  Play,
  Pause,
  Repeat2,
  SkipBack,
  SkipForward,
  Undo2,
  Redo2,
  ChartSpline,
  ZoomIn,
  ZoomOut,
  Maximize,
  Square,
  Scissors,
  Ellipsis,
  Layers,
  PanelLeft,
  PanelRight,
  X,
  ChevronRight,
  BookOpen,
  Clapperboard,
  CirclePlay,
  Check,
}

export const cari = (pola) => document.querySelector(pola)
export const aman = (nilai) =>
  String(nilai)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const batasi = (nilai, bawah, atas) => Math.min(atas, Math.max(bawah, nilai))
export const lambang = (nama, ukuran = 17) =>
  createElement(ikon[nama], {
    width: ukuran,
    height: ukuran,
    'stroke-width': 1.9,
    'aria-hidden': 'true',
  }).outerHTML
export const tombol = (aksi, gambar, judul, isi = '', kelas = '') =>
  `<button type="button" data-aksi="${aksi}" title="${aman(judul)}" aria-label="${aman(judul)}" class="${kelas}">${gambar ? lambang(gambar) : ''}${isi}</button>`

let penunda
export function pesan(teks) {
  const kotak = cari('#pemberitahuan')
  kotak.textContent = teks
  kotak.hidden = false
  clearTimeout(penunda)
  penunda = setTimeout(() => {
    kotak.hidden = true
  }, 3000)
}

export function menu(pemicu, daftar, x, y) {
  cari('#opsi')?.remove()
  const kotak = document.createElement('div')
  kotak.id = 'opsi'
  kotak.popover = 'auto'
  kotak.innerHTML = daftar
    .map(([aksi, gambar, label, pintasan]) =>
      aksi
        ? tombol(aksi, gambar, label, label + (pintasan ? `<kbd>${pintasan}</kbd>` : ''))
        : '<hr>',
    )
    .join('')
  document.body.append(kotak)
  kotak.showPopover()
  const batas = pemicu.getBoundingClientRect()
  kotak.style.left =
    Math.max(6, Math.min(x ?? batas.left, innerWidth - kotak.offsetWidth - 8)) + 'px'
  kotak.style.top =
    Math.max(6, Math.min(y ?? batas.bottom + 6, innerHeight - kotak.offsetHeight - 8)) + 'px'
  kotak.addEventListener('click', () => kotak.hidePopover())
  kotak.addEventListener('toggle', (acara) => {
    if (acara.newState === 'closed') kotak.remove()
  })
}
