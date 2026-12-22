# FlipPlay — Fullstack JWT & Creator Studio

Lanjutan API FlipPlay (Demo Modul 5) menggunakan **Laravel + JWT (`tymon/jwt-auth`)** dan frontend **React + Vite**.

> Catatan struktur: frontend utama berada di folder **`demoModul1/`** (React + Vite, dengan style/theme asli FlipPlay dipertahankan). Folder **`flipplay-web/`** dibiarkan sebagai cadangan referensi.

## Akun Demo (Environment Local)

| Role      | Email                   | Password      | Akses                                                     |
| :-------- | :---------------------- | :------------ | :-------------------------------------------------------- |
| `user`    | `shofa@gmail.com`       | `password123` | Katalog publik & koleksi pribadi                          |
| `creator` | `creator@flipplay.test` | `password123` | Katalog publik + **Creator Studio** (CRUD & upload cover) |
| `admin`   | `admin@flipplay.test`   | `password123` | Seluruh fitur termasuk manajemen user                     |

> Kredensial demo hanya dibuat saat `APP_ENV=local` atau `testing`.

## 1. Menjalankan Backend (`flipplay-api`)

```bash
cd flipplay-api
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Pastikan di `.env` backend terisi:

- `APP_URL=http://127.0.0.1:8000`
- `FRONTEND_URL=http://localhost:5173`
- `FILESYSTEM_DISK=public`

## 2. Menjalankan Frontend (`demoModul1`)

```bash
cd demoModul1
npm install
cp .env.example .env
npm run dev
```

Buka `http://localhost:5173`. Pastikan `VITE_API_BASE_URL=http://127.0.0.1:8000/api` di `.env` frontend.

## 3. Pengujian API (Postman / Bruno)

**Postman Collection (sesuai ketentuan):** file `FlipPlay_API.postman_collection.json` (root project).

1. Buka **Postman** -> *Import* -> pilih `FlipPlay_API.postman_collection.json`.
2. Pastikan variable collection `base_url` = `http://127.0.0.1:8000/api` (default sudah ada). Variable `token`/`user_id` akan terisi otomatis.
3. Jalankan request **Auth > Login** (akun creator/user di tabel akun demo). Script test menyimpan JWT ke variable `token` (dan `user_id`).
4. Jalankan request lain: Public (list/detail media), Creator Studio (create/update/delete + upload cover `FormData`), Collection user.
5. Kasus negatif tersedia di folder **Negative**: `401 Unauthorized` (tanpa token), `403 Forbidden` (role user create media), `422 Unprocessable Entity` (validasi).

Catatan upload: Create/Update memakai **multipart/form-data**; pilih file pada field `cover_image`. Update memakai `POST` + field `_method=PUT`.

**Alternatif (Bruno):** collection setara juga tersedia di folder `bruno/FlipPlay-API/` (environment `Local`).

## 4. Ringkasan Endpoint API

| Method   | Endpoint                               | Auth   | Role              | Deskripsi                             |
| :------- | :------------------------------------- | :----- | :---------------- | :------------------------------------ |
| `POST`   | `/api/auth/register`                   | Publik | Guest             | Daftar akun baru (`user`)             |
| `POST`   | `/api/auth/login`                      | Publik | Guest             | Login dan dapatkan JWT                |
| `GET`    | `/api/auth/me`                         | JWT    | Login             | Profil user aktif                     |
| `POST`   | `/api/auth/logout`                     | JWT    | Login             | Logout & blacklist JWT                |
| `GET`    | `/api/media`                           | Publik | Semua             | List konten (`?title=`)               |
| `GET`    | `/api/media/{media}`                   | Publik | Semua             | Detail konten                         |
| `POST`   | `/api/creator-studio/media`            | JWT    | `creator`/`admin` | Tambah konten + cover                 |
| `POST`   | `/api/creator-studio/media/{media}`    | JWT    | `creator`/`admin` | Update konten + cover (`_method=PUT`) |
| `DELETE` | `/api/creator-studio/media/{media}`    | JWT    | `creator`/`admin` | Hapus konten                          |
| `GET`    | `/api/users/{user}/collection`         | JWT    | Pemilik/`admin`   | List koleksi user                     |
| `POST`   | `/api/users/{user}/collection`         | JWT    | Pemilik/`admin`   | Tambah ke koleksi                     |
| `DELETE` | `/api/users/{user}/collection/{media}` | JWT    | Pemilik/`admin`   | Hapus dari koleksi                    |

## Troubleshooting Cepat

- **Gambar cover tidak muncul (`404`):** Jalankan `php artisan storage:link` dan pastikan `APP_URL` menyertakan port `:8000`.
- **Error CORS:** Pastikan `FRONTEND_URL` di `.env` backend sama persis dengan origin Vite (`http://localhost:5173`), lalu jalankan `php artisan config:clear`.
- **Upload file saat edit tidak terbaca:** Gunakan `POST` + field `_method=PUT` pada `FormData`, bukan `PUT` langsung.
