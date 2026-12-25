# FlipPlay Frontend (`demoModul1`)

Frontend utama aplikasi **FlipPlay** — katalog hiburan digital bertema "rak buku digital" untuk Anime, Drama, Manga, dan Light Novel. Dibangun dengan **React + Vite + Three.js** dan terhubung ke backend Laravel JWT (`flipPlay-api`).

## Repositori Terkait
- **Frontend (repo ini):** https://github.com/ShofaKhafiiy/FlipPlayFrontend
- **Backend (Laravel API):** https://github.com/ShofaKhafiiy/flipplay-API

## Deskripsi Singkat
FlipPlay frontend menyediakan pengalaman browsing katalog yang konsisten dengan identitas visual FlipPlay (dark warm palette, aksen brass, tipografi serif/sans). Aplikasi ini menangani autentikasi JWT, tampilan katalog publik, eksplorasi Vibe Grid, penyimpanan koleksi pribadi, serta panel Creator Studio untuk role `creator/admin`.

## Tech Stack
- React 19 + React Router 7
- Vite 8
- Axios (API client + interceptor JWT)
- Three.js (hero 3D book)
- CSS custom (`theme.css`, `app-react.css`, `motion.css`)

## Struktur Penting
```text
demoModul1/
├── .env.example
├── package.json
├── public/assets/                 # nav-loop.webm/mp4, nav-poster.jpg
└── src/
    ├── api/                       # client.js, authService.js, mediaService.js
    ├── components/                # Navbar, Footer, BookCard, ShelfStrip, Toast, dll.
    ├── context/AuthContext.jsx    # state auth + guard + handler 401 global
    ├── pages/                     # Home, VibeGrid, Login, Register, CreatorStudio
    ├── styles/                    # theme.css, app-react.css, motion.css
    ├── three/heroScene.js         # scene 3D hero (anchor-based)
    └── utils/                     # storage, errors, parallax
```

## Prasyarat
- Node.js 18+ (disarankan LTS terbaru) dan npm
- Backend FlipPlay aktif (`http://127.0.0.1:8000`)
- Git

## Instalasi & Konfigurasi

### 1) Install dependency
```bash
cd demoModul1
npm install
```

### 2) Siapkan environment
```bash
cp .env.example .env
```

Isi `demoModul1/.env`:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

> `VITE_API_BASE_URL` tanpa trailing slash. Semua request API memakai nilai ini (`src/api/client.js`).

### 3) Jalankan development server
```bash
npm run dev
```
Buka `http://localhost:5173`.

### 4) Build & preview produksi
```bash
npm run build
npm run preview
```

### 5) Lint
```bash
npm run lint
```

## Menjalankan Backend (dependensi API)
Frontend membutuhkan backend untuk auth/katalog/koleksi/creator studio.

```bash
cd ../flipPlay-api
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
# set DB_* ke MariaDB lokal dan buat database fliplay_api
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Pastikan backend `.env`:
```env
APP_URL=http://127.0.0.1:8000
FRONTEND_URL=http://localhost:5173
FILESYSTEM_DISK=public
```

## Akun Demo (local/testing)
| Role | Email | Password | Akses |
| --- | --- | --- | --- |
| user | `shofa@gmail.com` | `password123` | Katalog publik + simpan koleksi |
| creator | `creator@flipplay.test` | `password123` | + Creator Studio (CRUD media) |
| admin | `admin@flipplay.test` | `password123` | Akses creator/admin |

## Fitur & Cara Penggunaan

### 1. Landing Page (`/`)
- **Hero 3D:** buku 3D Three.js diposisikan ke `[data-hero-anchor]` (tidak menimpa teks), fallback aman bila WebGL/motion dibatasi.
- **ShelfStrip interaktif:** tombol Anime/Drama/Manga/Light Novel (klik/hover/fokus) mengubah judul, deskripsi, dan gambar.
- **Baru di rak:** memuat media dari `GET /api/media`.
  - loading: spinner "Memuat koleksi..."
  - error: pesan + tombol **Coba lagi**
  - kosong: status rak kosong
  - sukses: kartu media; klik kartu membuka `site_url` (jika ada)
- **Kontak:** form tidak mengklaim pesan tersimpan ke server; tombol menyalin pesan ke clipboard (fallback textarea manual).

### 2. Vibe Grid (`/vibe-grid`)
- **Gabungan data:** media lokal FlipPlay (API) + katalog Kitsu.
- **Kontrol:** pencarian judul, filter genre, sort, filter tipe (Anime/Drama/Manga/Light Novel), load more.
- **Detail modal:** menampilkan metadata/sinopsis; item lokal bisa disimpan ke koleksi (jika login).

Cara pakai: buka menu **Vibe Grid** → cari/filter/sort → klik kartu untuk detail.

### 3. Autentikasi (`/login`, `/register`)
- Login memanggil `POST /api/auth/login`; token + user + role disimpan di `localStorage` (`flipplay_token`, `flipplay_user`, `flipplay_role`).
- Register memanggil `POST /api/auth/register`; jika respons berisi token maka sesi langsung aktif.
- Logout memanggil `POST /api/auth/logout` lalu membersihkan sesi lokal.
- 401 global (selain login/register/logout) otomatis clear session dan redirect ke `/login` dengan pesan sesi berakhir.

### 4. Koleksi Pribadi (user login)
- Tombol **+ Simpan ke Koleksi** muncul pada kartu/item lokal saat user login.
- Aksi memanggil `POST /api/users/{user}/collection` dengan `media_id`.
- Feedback sukses/gagal ditampilkan lewat toast/banner.
- Catatan: UI saat ini menyediakan aksi simpan (belum ada halaman daftar/hapus koleksi).

### 5. Creator Studio (`/creator-studio`, creator/admin)
- Guard frontend: `CreatorRoute` (harus login + role `creator`/`admin`).
- Fitur: list media, tambah media, edit media, hapus media, upload cover.
- Upload memakai `FormData` (`cover_image`), update memakai `POST` + `_method=PUT` (kompatibel parsing file PHP).
- Field form: judul, tipe, format, genre, tahun, sinopsis, site URL, cover image.

Cara pakai: login sebagai creator/admin → buka **Creator Studio** → isi form → Simpan/Perbarui.

### 6. Aksesibilitas & UX
- Skip link ke konten.
- Fokus keyboard terlihat (`:focus-visible`).
- Navigasi keyboard ShelfStrip (`Tab`, `Enter/Space`, `aria-pressed`).
- Toast memakai `role="status"`/`aria-live`.
- `prefers-reduced-motion`: animasi/parallax/video dekoratif direduksi; hero 3D menghormati reduced motion.

## Integrasi API (ringkas)
| Fitur UI | Endpoint |
| --- | --- |
| Login | `POST /api/auth/login` |
| Register | `POST /api/auth/register` |
| Profil | `GET /api/auth/me` |
| Logout | `POST /api/auth/logout` |
| List/detail media | `GET /api/media`, `GET /api/media/{media}` |
| Simpan koleksi | `POST /api/users/{user}/collection` |
| Creator CRUD | `POST/POST(_method=PUT)/DELETE /api/creator-studio/media...` |

## Skrip NPM
- `npm run dev` — jalankan Vite dev server
- `npm run build` — build produksi
- `npm run preview` — preview hasil build
- `npm run lint` — ESLint

## Troubleshooting
- **Data katalog kosong/gagal:** pastikan backend jalan di `127.0.0.1:8000` dan `VITE_API_BASE_URL` benar.
- **CORS:** set `FRONTEND_URL=http://localhost:5173` di backend lalu `php artisan config:clear`.
- **401/sesi habis:** login ulang; token lokal akan dibersihkan otomatis.
- **Cover tidak tampil:** jalankan `php artisan storage:link` dan cek `APP_URL` backend.
- **Perubahan `.env` tidak terbaca:** restart `npm run dev`.

## Catatan Repo
- File `repomix-output.*` bersifat lokal/artefak dan **tidak perlu dipush**.
