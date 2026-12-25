# FlipPlay Frontend (demoModul1)

## Deskripsi Singkat
FlipPlay adalah aplikasi web katalog hiburan digital bertema "rak buku digital" yang menyatukan konten **Anime, Drama, Manga, dan Light Novel** dalam satu antarmuka. Repository ini berisi **frontend utama** FlipPlay berbasis **React + Vite + Three.js**. Frontend terhubung ke backend Laravel (`flipPlay-api`) untuk autentikasi JWT, katalog media, koleksi pribadi, dan Creator Studio.

## Langkah Instalasi, Konfigurasi, dan Cara Menjalankan

### Prasyarat
- Node.js + npm
- Backend FlipPlay (`flipPlay-api`) sudah berjalan
- Git

### 1. Instalasi
```bash
cd demoModul1
npm install
cp .env.example .env
```

### 2. Konfigurasi `.env`
```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```
Pastikan URL mengarah ke backend Laravel yang aktif.

### 3. Jalankan Frontend
```bash
npm run dev
```
Buka `http://localhost:5173`.

### 4. Build Produksi (opsional)
```bash
npm run build
npm run preview
```

### 5. Menjalankan Backend (dibutuhkan untuk data/API)
```bash
cd flipPlay-api
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
# atur DB_* ke MariaDB/MySQL lokal (DB_DATABASE=fliplay_api)
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Akun demo (local/testing): `shofa@gmail.com` / `creator@flipplay.test` / `admin@flipplay.test` dengan password `password123`.

## Daftar Fitur dan Cara Penggunaan

### 1. Landing Page FlipPlay
- **Fitur:** Hero 2 kolom dengan buku 3D (Three.js) yang diposisikan ke anchor kanan, strip format interaktif (Anime/Drama/Manga/Light Novel), section "Baru di rak", About, dan Kontak.
- **Cara pakai:** buka `/`. Pada strip format, klik/hover/fokus tombol Anime/Drama/Manga/Light Novel untuk mengganti deskripsi. Scroll ke "Baru di rak" untuk melihat konten dari API.

### 2. Katalog Publik "Baru di Rak" (dari API)
- **Fitur:** Mengambil daftar media dari `GET /api/media` dan menampilkannya sebagai kartu buku.
- **Cara pakai:** buka halaman utama. Saat memuat tampil indikator loading; jika gagal tampil pesan error dan tombol **Coba lagi**; jika kosong tampil status rak kosong. Klik kartu untuk membuka `site_url` media (bila tersedia).

### 3. Vibe Grid (Eksplorasi Katalog)
- **Fitur:** Halaman eksplorasi yang menggabungkan media lokal FlipPlay (API) dengan data Kitsu, dilengkapi pencarian, filter tipe, sort, dan modal detail.
- **Cara pakai:** buka menu **Vibe Grid** (`/vibe-grid`). Ketik judul di kolom cari, pilih filter/sort. Klik kartu untuk membuka detail; dari modal bisa membuka sumber eksternal. Untuk item lokal (FlipPlay), user login bisa menyimpan ke koleksi.

### 4. Autentikasi (Login/Register/Logout)
- **Fitur:** Form login/register terhubung ke endpoint JWT backend. Token, role, dan user disimpan di `localStorage` dan dipakai untuk request protected.
- **Cara pakai:** buka `/login` atau `/register`. Login dengan akun demo atau akun baru. Setelah login navbar menampilkan identitas/role; klik **Logout** untuk keluar (token di-blacklist di backend).

### 5. Simpan ke Koleksi Pribadi
- **Fitur:** User yang sudah login dapat menambahkan media lokal ke koleksi pribadi (`POST /api/users/{user}/collection`). Feedback ditampilkan sebagai toast.
- **Cara pakai:** login sebagai `user/creator/admin`, lalu klik **+ Simpan ke Koleksi** pada kartu di beranda atau detail item lokal di Vibe Grid. Jika sudah pernah disimpan, backend menolak duplikat.

### 6. Creator Studio (Role `creator`/`admin`)
- **Fitur:** Halaman CRUD media untuk creator/admin. Mendukung tambah, edit, hapus, dan upload cover (`multipart/form-data`, field `cover_image`). Update memakai `POST` + `_method=PUT`.
- **Cara pakai:** login sebagai `creator@flipplay.test` atau `admin@flipplay.test`, buka `/creator-studio`. Isi form lalu simpan; gunakan tombol edit/hapus pada daftar. Route dilindungi guard frontend (`ProtectedRoute`).

### 7. Aksesibilitas & Perilaku UI
- **Fitur:** Fokus keyboard terlihat (`:focus-visible`), navigasi keyboard pada ShelfStrip (`Tab`, `aria-pressed`), toast `aria-live`, dan dukungan `prefers-reduced-motion` (animasi/video dekoratif direduksi).
- **Cara pakai:** navigasi dengan keyboard (`Tab`/`Shift+Tab`/`Enter`). Aktifkan "Reduce motion" di OS untuk mode minim animasi.

## Koneksi API
Frontend memakai `VITE_API_BASE_URL` dan Axios interceptor (`src/api/client.js`) untuk menyisipkan Bearer token otomatis serta menangani 401 (sesi berakhir).
