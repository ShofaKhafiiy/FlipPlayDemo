# FlipPlay Design System

Sumber: `src/styles/theme.css`, `index.html`, `src/components/Navbar.jsx`, `src/components/Footer.jsx`.
Dicatat sebelum redesain landing page (Modul 6 / Master Prompt Redesain Landing Page FlipPlay).
Tidak ada CLI atau layanan eksternal yang dipakai; dokumen ini lokal di repo.

## Identitas visual (dipertahankan)

- Latar gelap hangat, aksen emas/brass, teks krem.
- Judul serif, teks isi sans-serif.
- Tombol pil: solid emas (`--color-brass`) dan outline (`--color-brass` transparan).
- Tagline "Watch it. Read it. Live it." dengan baris terakhir miring keemasan.
- Suasana "rak buku digital": buku 3D adalah satu-satunya elemen mencolok, sisanya tenang.
- Bahasa Indonesia untuk seluruh copy, kecuali tagline dan nama kategori (Anime, Drama, Manga, Light Novel).

## Token warna (persis dari `@theme` di `theme.css`)

| Token | Nilai | Peran |
| --- | --- | --- |
| `--color-ink` | `#0b0907` | Latar halaman |
| `--color-ink-2` | `#14100c` | Permukaan kartu / panel |
| `--color-ink-3` | `#1d1712` | Permukaan tersembunyi / thumbnail |
| `--color-parchment` | `#f2e6cf` | Teks utama |
| `--color-parchment-dim` | `#c9b99a` | Teks sekunder |
| `--color-brass` | `#c79a4b` | Aksen utama, tombol solid |
| `--color-brass-soft` | `#e2c07a` | Aksen terang, fokus, tagline miring |
| `--color-wood` | `#5a2f22` | Kulit buku / sampul cadangan |
| `--color-wood-dark` | `#3a1d15` | Tulang buku |

Kontras pada latar gelap (`#0b0907`): krem 16,09:1, krem-redup 10,31:1, brass 7,72:1, brass-soft 11,41:1.
Pada kartu terang (`#f2e6cf`): teks gelap `#0b0907` 16,09:1. **Jangan** memakai `--color-parchment-dim` di atas `--color-parchment` (1,56:1).

## Tipografi

- `--font-display`: `"Cormorant Garamond", "Georgia", serif` (judul, tagline, nama merek). Dimuat di `index.html` via Google Fonts, berat 400/500/600 + italic 400/500.
- `--font-body`: `"Inter", "Segoe UI", sans-serif` (isi, label, tombol). Dimuat berat 400/500/600.
- Skala judul: hero `clamp(2.6rem, 7vw, 5.4rem)`, bagian `clamp(1.9rem, 4vw, 3rem)`, kartu `1.6rem`.
- Baris terakhir tagline memakai `font-style: italic; color: var(--color-brass-soft)` (pengecualian eksplisit dari aturan anti-italic headline).

## Tata letak & spasi

- Kontainer tunggal: `--container: 1180px`, gutter `--gutter: clamp(1.25rem, 4vw, 3rem)`. Berlaku untuk navbar, hero, dan seluruh section agar tepi kiri teks hero sejajar dengan merek di navbar.
- Skala spasi: `0.5 / 1 / 1.5 / 2 / 3 / 4 / 5rem`.
- Hero desktop: grid dua kolom `minmax(0, 1.15fr) minmax(0, 0.85fr)`; teks kiri, `[data-hero-anchor]` kanan dengan tinggi 60–70% tinggi hero; tanpa `data-depth` dan tanpa vignette tengah.
- Hero mobile: satu kolom, teks + CTA lebih dulu, anchor buku di bawahnya.
- Strip "Rak pilihan" (`nav-loop.webm`/`.mp4` + `nav-poster.jpg`) diletakkan **di bawah hero**, bukan di dalam grid hero.
- Koleksi: grid `repeat(auto-fill, minmax(160px, 1fr))`, status memuat / kosong / gagal (dengan tombol "Coba lagi") saling eksklusif.
- Notifikasi aksi ("Simpan ke Koleksi") memakai toast tetap dekat pengguna, bukan banner di dalam section.

## Komponen

- `.btn--brass`: latar brass, teks `#1a1208` (7,19:1), radius pill, tanpa gradien.
- `.btn--ghost`: border `rgba(199, 154, 75, 0.4)`, teks krem, latar transparan.
- Fokus keyboard: `:focus-visible` outline `2px solid var(--color-brass-soft)`, offset `3px`.
- `.book__cover`, `.book__spine`, `.book__kind`, `.book__title`, `.book__meta` dipertahankan dari tema asli.
- Navbar: video latar `nav-loop.webm`/`.mp4` + `.nav__scrim` + menu hamburger di <900px (sudah ada).
- Footer: satu baris merek, tagline, tautan, dan hak cipta (tanpa kolom berlebih).

## Gerak & aksesibilitas

- Buku 3D satu-satunya animasi utama; `heroScene.js` berhenti saat hero di luar layar, tab tersembunyi, atau `prefers-reduced-motion: reduce`.
- Video strip/navbar dihentikan/di-sembunyikan pada `prefers-reduced-motion`, fallback poster tampil.
- Tidak ada fade-up per bagian; tidak ada parallax `data-depth` di hero/About.
- Kontras minimum 4,5:1 untuk teks isi dan 3:1 untuk teks besar.
