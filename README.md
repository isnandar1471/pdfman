# PDFman

> Pahlawan untuk setiap PDF-mu

Aplikasi web pengolah PDF berbasis browser (_client-side_) yang gratis, tanpa akun, tanpa upload ke server, dan tetap bisa berjalan offline setelah halaman dimuat.

- Repositori: [github.com/isnandar1471/pdfman](https://github.com/isnandar1471/pdfman)
- Situs: [isnandar1471.github.io/pdfman](https://isnandar1471.github.io/pdfman/)

## Prinsip Privasi & Cara Kerja

Seluruh pemrosesan PDF dilakukan langsung di memori browser menggunakan [`pdf-lib`](https://pdf-lib.js.org/):

- **Tanpa upload** — File dibaca langsung dari perangkatmu dan tidak pernah dikirim ke server.
- **Tanpa akun** — Langsung pakai tanpa perlu registrasi atau login.
- **Tanpa penyimpanan** — File diproses di memori dan hilang setelah halaman ditutup.
- **Bisa offline** — Tetap dapat digunakan tanpa koneksi internet setelah halaman pertama kali dimuat.

## Fitur

### Tersedia Saat Ini

- **Gabungkan PDF** (`/merge`) — Menggabungkan beberapa file PDF menjadi satu dokumen.
- **Split PDF** (`/split`) — Memisahkan halaman PDF dengan tiga mode:
  - `extract`: memilih halaman tertentu secara manual.
  - `range`: memisahkan berdasarkan rentang halaman (contoh: `1-3, 4-6`).
  - `per-page`: memecah setiap halaman menjadi file PDF terpisah.

### Segera Hadir

- **Rotate PDF** (`/rotate`) — Memutar orientasi halaman PDF.
- **Hapus Halaman** (`/delete`) — Membuang halaman yang tidak diperlukan.
- **Gambar ke PDF** (`/img-to-pdf`) — Mengonversi gambar JPG/PNG menjadi PDF.
- **PDF ke Gambar** (`/pdf-to-img`) — Mengekspor halaman PDF menjadi gambar.

## Tech Stack

- **Framework**: SvelteKit & Svelte 5
- **Bahasa**: TypeScript
- **Styling**: Tailwind CSS v4
- **PDF Engine**: `pdf-lib`
- **Ikon**: Flowbite Svelte Icons
- **Tooling**: Vite, ESLint, Prettier, `svelte-check`
- **Hosting**: GitHub Pages (`adapter-static`)

## Menjalankan Secara Lokal

### Prasyarat

- Node.js `22.23.5` (sesuai [`.nvmrc`](.nvmrc))
- `npm`

### Instalasi & Menjalankan

```sh
git clone https://github.com/isnandar1471/pdfman.git
cd pdfman
npm install
npm run dev
```

Atau jalankan sekaligus membuka tab browser:

```sh
npm run dev -- --open
```

### Script yang Tersedia

| Script                | Deskripsi                                                             |
| --------------------- | --------------------------------------------------------------------- |
| `npm run dev`         | Menjalankan server pengembangan Vite                                  |
| `npm run build`       | Mem-build aplikasi untuk produksi                                     |
| `npm run preview`     | Menjalankan preview hasil build produksi                              |
| `npm run check`       | Menjalankan `svelte-kit sync` dan type-checking dengan `svelte-check` |
| `npm run check:watch` | Menjalankan `svelte-check` dalam mode watch                           |
| `npm run lint`        | Memeriksa formatting (Prettier) dan linting (ESLint)                  |
| `npm run format`      | Memformat seluruh file dengan ESLint & Prettier                       |

## Deploy

Situs di-deploy otomatis ke GitHub Pages lewat GitHub Actions
([`deploy.yml`](.github/workflows/deploy.yml)) setiap ada push ke `main`.
Deploy manual bisa dijalankan dari tab **Actions** → **Deploy to GitHub Pages** → **Run workflow**.

Jika memakai fork, atur dulu **Settings → Pages → Source** ke **GitHub Actions**.

Build memakai `adapter-static` dan hasilnya ada di folder `build/`.
Base path diatur lewat environment variable `BASE_PATH`, yang diisi otomatis oleh workflow.
Untuk mencobanya secara lokal (PowerShell):

```powershell
$env:BASE_PATH = '/pdfman'
npm run build
npm run preview
Remove-Item Env:BASE_PATH
```

## Struktur Proyek

```text
src/
├── routes/           # Halaman SvelteKit (beranda, merge, split, about, how-it-works, dll.)
├── lib/
│   ├── components/   # Komponen UI reusable (AppHeader, FileDropzone, Stepper, dll.)
│   ├── data/         # Metadata statis (daftar tool, FAQ, info pembuat)
│   ├── pdf/          # Logika pemrosesan PDF client-side (merge, split)
│   └── utils/        # Utilitas pendukung (riwayat tool terbaru)
static/               # Aset statis publik
```

## Pembuat

- **Isnandar Fajar Pangestu** — [GitHub](https://github.com/isnandar1471/pdfman)
