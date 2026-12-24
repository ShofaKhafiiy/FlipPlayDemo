import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { addToCollection, fetchMediaList } from '../api/mediaService';
import BookCard from '../components/BookCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { initHeroScene } from '../three/heroScene';
import { extractErrorMessage } from '../utils/errors';
import { initParallax } from '../utils/parallax';

const FORMATS = [
  {
    kind: 'Anime',
    title: 'Cerita animasi untuk tiap suasana',
    copy: 'Dari petualangan ringan hingga dunia fantasi yang penuh karakter unik.',
    image:
      'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&w=1000&q=85',
    alt: 'Ilustrasi layar untuk kategori anime',
  },
  {
    kind: 'Drama',
    title: 'Kisah yang dekat dengan keseharian',
    copy: 'Penuh emosi, konflik, dan momen yang membuat penasaran sampai akhir.',
    image:
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=85',
    alt: 'Ilustrasi suasana menonton drama',
  },
  {
    kind: 'Manga',
    title: 'Baca halaman demi halaman',
    copy: 'Pengalaman digital yang ringkas dan nyaman untuk sesi membaca panjang.',
    image:
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1000&q=85',
    alt: 'Buku yang mewakili kategori manga',
  },
  {
    kind: 'Light Novel',
    title: 'Narasi yang membuka dunia baru',
    copy: 'Masuk lebih dalam ke cerita melalui kata-kata yang berkembang pelan.',
    image:
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=85',
    alt: 'Koleksi buku yang mewakili light novel',
  },
];

export default function HomePage() {
  const rootRef = useRef(null);
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [copiedText, setCopiedText] = useState('');
  const [stripVideoReady, setStripVideoReady] = useState(false);

  useEffect(() => {
    const cleanupParallax = initParallax(rootRef.current || document);
    const controller = new AbortController();
    let cleanupHero = () => {};
    initHeroScene(rootRef.current?.querySelector('[data-hero]'), {
      signal: controller.signal,
    }).then((fn) => {
      if (controller.signal.aborted) fn();
      else cleanupHero = fn;
    });
    return () => {
      controller.abort();
      cleanupParallax();
      cleanupHero();
    };
  }, []);

  const loadMedia = useCallback(async () => {
    setLoadState('loading');
    setLoadError('');
    try {
      const list = await fetchMediaList();
      setItems(Array.isArray(list) ? list : []);
      setLoadState('ready');
    } catch (error) {
      // 401 ditangani global interceptor (redirect login + pesan sesi berakhir)
      setLoadError(extractErrorMessage(error));
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleOpen = (item) => {
    if (item?.site_url) {
      window.open(item.site_url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleAddCollection = async (mediaId) => {
    if (!user?.id) return;
    setSavingId(mediaId);
    try {
      await addToCollection(user.id, mediaId);
      setToast({ type: 'success', text: 'Berhasil ditambahkan ke koleksi Anda.' });
    } catch (error) {
      setToast({ type: 'error', text: extractErrorMessage(error) });
    } finally {
      setSavingId(null);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const category = String(data.get('category') || 'feedback');
    const message = String(data.get('message') || '').trim();
    if (!message) return;

    const composed = [
      name ? `Nama: ${name}` : '',
      email ? `Email: ${email}` : '',
      `Topik: ${category}`,
      '',
      message,
    ]
      .filter((line, index) => line !== '' || index === 3)
      .join('\n');

    setCopiedText('');
    try {
      await navigator.clipboard.writeText(composed);
      setToast({
        type: 'success',
        text: 'Pesan disalin. Kirimkan lewat kanal kontak FlipPlay.',
      });
    } catch {
      setCopiedText(composed);
      setToast({ type: 'warning', text: 'Salin pesan yang ditampilkan di bawah secara manual.' });
    }
  };

  return (
    <>
      <main id="konten" ref={rootRef}>
        <section className="hero" id="home" data-hero>
          <div className="hero__poster" aria-hidden="true" />
          <canvas className="hero__canvas" data-hero-canvas aria-hidden="true" />
          <div className="hero__vignette" aria-hidden="true" />

          <div className="hero__inner container">
            <div className="hero__content">
              <h1 className="hero__title">
                Watch it.<br />
                Read it.<br />
                <span>Live it.</span>
              </h1>
              <p className="hero__lede">
                FlipPlay menyatukan anime, drama, manga, dan light novel dalam satu
                rak digital yang nyaman untuk dijelajahi.
              </p>
              <div className="hero__actions">
                <Link className="btn btn--brass" to="/vibe-grid">
                  Jelajahi koleksi
                </Link>
                <a className="hero__text-link" href="#about">
                  Kenapa FlipPlay?
                </a>
              </div>
            </div>

            <div className="hero__slot">
              <div className="hero__anchor" data-hero-anchor aria-hidden="true" />
            </div>
          </div>
        </section>

        <section className="shelf-strip container" aria-label="Suasana rak FlipPlay">
          <figure className="shelf-strip__figure">
            <div
              className={`shelf-strip__media${
                stripVideoReady ? ' shelf-strip__media--video' : ''
              }`}
            >
              <video
                className="shelf-strip__video"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/assets/nav-poster.jpg"
                onCanPlay={() => setStripVideoReady(true)}
                onError={() => setStripVideoReady(false)}
              >
                <source
                  src="/assets/nav-loop.webm"
                  type="video/webm"
                  onError={() => setStripVideoReady(false)}
                />
                <source
                  src="/assets/nav-loop.mp4"
                  type="video/mp4"
                  onError={() => setStripVideoReady(false)}
                />
              </video>
              <img
                className="shelf-strip__fallback"
                src="/assets/nav-poster.jpg"
                alt="Suasana rak buku digital FlipPlay"
                loading="eager"
              />
            </div>
            <figcaption className="shelf-strip__caption">
              <span>Rak pilihan</span>
              <span>Anime · Drama · Manga · Light Novel</span>
            </figcaption>
          </figure>
        </section>

        <section className="section" id="koleksi">
          <div className="section__head">
            <h2 className="section__title">Baru di rak</h2>
            <p className="section__lede">
              Koleksi media FlipPlay yang bisa kamu buka dan simpan ke daftar pribadi.
            </p>
          </div>

          {loadState === 'loading' ? (
            <LoadingSpinner label="Memuat koleksi..." />
          ) : loadState === 'error' ? (
            <div className="shelf-state shelf-state--error" role="alert">
              <p className="shelf-state__title">Koleksi gagal dimuat.</p>
              <p className="shelf-state__hint">{loadError}</p>
              <button type="button" className="btn btn--ghost shelf-state__retry" onClick={loadMedia}>
                Coba lagi
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="shelf-state">
              <p className="shelf-state__title">Rak masih kosong.</p>
              <p className="shelf-state__hint">
                Konten yang ditambahkan melalui Creator Studio akan tampil di sini.
              </p>
            </div>
          ) : (
            <div className="book-grid home-api-grid">
              {items.map((item) => (
                <BookCard
                  key={item.id}
                  item={item}
                  onOpen={handleOpen}
                  footer={
                    isAuthenticated ? (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm btn--block"
                        onClick={() => handleAddCollection(item.id)}
                        disabled={savingId === item.id}
                      >
                        {savingId === item.id ? 'Menyimpan...' : '+ Simpan ke Koleksi'}
                      </button>
                    ) : null
                  }
                />
              ))}
            </div>
          )}
        </section>

        <section className="section" id="explore">
          <div className="section__head">
            <h2 className="section__title">Empat format, satu rak</h2>
            <p className="section__lede">
              Pilih cerita sesuai suasana tanpa berpindah-pindah platform.
            </p>
          </div>

          <div className="format-grid">
            {FORMATS.map((format) => (
              <article className="format-card" key={format.kind}>
                <img
                  className="format-card__media"
                  src={format.image}
                  alt={format.alt}
                  loading="lazy"
                />
                <div className="format-card__body">
                  <span className="format-card__kind">{format.kind}</span>
                  <h3 className="format-card__title">{format.title}</h3>
                  <p className="format-card__copy">{format.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section section--about" id="about">
          <div className="about__copy">
            <h2 className="section__title">
              Tidak perlu memilih antara menonton atau membaca.
            </h2>
            <p>
              FlipPlay dirancang sebagai satu pengalaman terpadu untuk menikmati
              berbagai bentuk cerita digital.
            </p>
            <p>
              Dari episode yang sedang ditonton sampai halaman terakhir yang
              dibaca, semuanya berada dalam satu ekosistem hiburan yang mudah
              dipahami.
            </p>
          </div>
        </section>

        <section className="section" id="contact">
          <div className="contact">
            <div className="contact__head">
              <h2 className="section__title">Punya cerita untuk FlipPlay?</h2>
              <p className="section__lede">
                Formulir ini belum terhubung ke layanan pengiriman pesan, jadi isian
                tidak disimpan. Salin pesanmu untuk dibagikan lewat kanal kontak
                FlipPlay.
              </p>
            </div>

            <form className="contact__form" onSubmit={handleContactSubmit}>
              <label className="contact__field">
                <span className="contact__label">Nama (opsional)</span>
                <input
                  className="contact__input"
                  name="name"
                  type="text"
                  placeholder="Nama Anda"
                  autoComplete="name"
                />
              </label>

              <label className="contact__field">
                <span className="contact__label">Email (opsional)</span>
                <input
                  className="contact__input"
                  name="email"
                  type="email"
                  placeholder="nama@email.com"
                  autoComplete="email"
                />
              </label>

              <label className="contact__field contact__field--full">
                <span className="contact__label">Topik</span>
                <select className="contact__input" name="category">
                  <option value="feedback">Masukan</option>
                  <option value="content">Saran konten</option>
                  <option value="collaboration">Kolaborasi</option>
                </select>
              </label>

              <label className="contact__field contact__field--full">
                <span className="contact__label">Pesan</span>
                <textarea
                  className="contact__input contact__textarea"
                  name="message"
                  rows={5}
                  placeholder="Tulis pesan Anda..."
                  required
                />
              </label>

              <div className="contact__field contact__field--full">
                <button className="btn btn--brass contact__submit" type="submit">
                  Salin pesan
                </button>
                {copiedText && (
                  <div className="contact__copy" role="status" aria-live="polite">
                    <p className="contact__label">Salin teks di bawah secara manual:</p>
                    <textarea
                      className="contact__input contact__textarea"
                      readOnly
                      value={copiedText}
                      onFocus={(e) => e.currentTarget.select()}
                    />
                  </div>
                )}
              </div>
            </form>
          </div>
        </section>
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
