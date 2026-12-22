import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { addToCollection, fetchMediaList } from '../api/mediaService';
import AlertBanner from '../components/AlertBanner';
import BookCard from '../components/BookCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { initHeroScene } from '../three/heroScene';
import { extractErrorMessage } from '../utils/errors';
import { initParallax } from '../utils/parallax';

export default function HomePage() {
  const rootRef = useRef(null);
  const { isAuthenticated, user } = useAuth();
  const [contactStatus, setContactStatus] = useState('');
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const cleanupParallax = initParallax(rootRef.current || document);
    let cleanupHero = () => {};
    let active = true;

    initHeroScene().then((fn) => {
      if (active && typeof fn === 'function') cleanupHero = fn;
      else if (typeof fn === 'function') fn();
    });

    return () => {
      active = false;
      cleanupParallax();
      cleanupHero();
    };
  }, []);

  const loadMedia = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await fetchMediaList();
      setItems(Array.isArray(list) ? list : []);
      setFeedback(null);
    } catch (error) {
      // 401 ditangani global interceptor (redirect login + pesan sesi berakhir)
      setFeedback({ type: 'error', text: extractErrorMessage(error) });
    } finally {
      setIsLoading(false);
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
    setFeedback(null);
    try {
      await addToCollection(user.id, mediaId);
      setFeedback({ type: 'success', text: 'Berhasil ditambahkan ke koleksi Anda.' });
    } catch (error) {
      setFeedback({ type: 'error', text: extractErrorMessage(error) });
    } finally {
      setSavingId(null);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get('name') || '').trim() || 'Teman FlipPlay';
    setContactStatus(`Terima kasih, ${name}! Pesan Anda sudah tercatat di halaman ini.`);
    e.currentTarget.reset();
  };

  return (
    <main id="konten" ref={rootRef}>
      <section className="hero" id="home" data-hero>
        <div className="hero__poster" aria-hidden="true" />
        <canvas className="hero__canvas" data-hero-canvas aria-hidden="true" />
        <div className="hero__vignette" aria-hidden="true" />

        <div className="hero__content" data-depth="0.15">
          <p className="eyebrow">Your entertainment shelf</p>
          <h1 className="hero__title">
            Watch it.<br />
            Read it.<br />
            <span>Live it.</span>
          </h1>
          <p className="hero__lede">
            FlipPlay menyatukan anime, drama, manga, dan light novel dalam satu
            ruang hiburan digital yang sederhana dan nyaman.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--brass" to="/vibe-grid">
              Jelajahi koleksi
            </Link>
            <a className="btn btn--ghost" href="#about">
              Kenapa FlipPlay?
            </a>
          </div>

          <div className="hero__stats" aria-label="Ringkasan FlipPlay">
            <div className="stat">
              <p className="stat__value">4</p>
              <p className="stat__label">Format hiburan</p>
            </div>
            <div className="stat">
              <p className="stat__value">1</p>
              <p className="stat__label">Ruang terpadu</p>
            </div>
            <div className="stat">
              <p className="stat__value">∞</p>
              <p className="stat__label">Cerita</p>
            </div>
          </div>
        </div>

        <figure className="hero__feature" aria-label="Cuplikan suasana FlipPlay">
          <div className="hero__feature-media">
            <video
              className="hero__feature-video"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/assets/nav-poster.jpg"
            >
              <source src="/assets/nav-loop.webm" type="video/webm" />
              <source src="/assets/nav-loop.mp4" type="video/mp4" />
            </video>
            <img
              className="hero__feature-fallback"
              src="/assets/nav-poster.jpg"
              alt="Suasana perpustakaan digital FlipPlay"
              loading="eager"
            />
          </div>
          <figcaption className="hero__feature-caption">
            <span className="hero__feature-tag">Featured shelf</span>
            <span className="hero__feature-note">Anime · Drama · Manga · Light Novel</span>
          </figcaption>
        </figure>

        <a className="hero__scroll" href="#koleksi">
          Gulir
        </a>
      </section>

      <section className="section section--api" id="koleksi">
        <div className="section__head" data-reveal>
          <p className="eyebrow">Koleksi FlipPlay</p>
          <h2 className="section__title">Konten dari API.</h2>
          <p className="section__lede">
            Daftar media langsung dari API FlipPlay. Konten baru yang diunggah
            creator akan muncul di sini.
          </p>
        </div>

        <AlertBanner
          type={feedback?.type}
          message={feedback?.text}
          onClose={() => setFeedback(null)}
        />

        {isLoading ? (
          <LoadingSpinner label="Mengambil konten dari server..." />
        ) : items.length === 0 ? (
          <div className="shelf-state">
            <p className="shelf-state__title">Belum ada konten.</p>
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
        <div className="section__head" data-reveal>
          <p className="eyebrow">Explore the shelf</p>
          <h2 className="section__title">Pick your mood.</h2>
          <p className="section__lede">
            Empat kategori utama FlipPlay dirancang untuk membuat pengguna
            menemukan hiburan tanpa berpindah-pindah platform.
          </p>
        </div>

        <div className="format-grid" data-reveal>
          <article className="format-card">
            <img
              className="format-card__media"
              src="https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&w=1000&q=85"
              alt="Ilustrasi layar untuk kategori anime"
              loading="lazy"
            />
            <div className="format-card__body">
              <div className="format-card__top">
                <span className="format-card__index">01 / Watch</span>
                <span className="format-card__kind">Anime</span>
              </div>
              <h3 className="format-card__title">Anime After Hours</h3>
              <p className="format-card__copy">
                Temukan cerita animasi dari petualangan ringan hingga dunia
                fantasi yang penuh karakter unik.
              </p>
            </div>
          </article>

          <article className="format-card">
            <img
              className="format-card__media"
              src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=85"
              alt="Ilustrasi suasana menonton drama"
              loading="lazy"
            />
            <div className="format-card__body">
              <div className="format-card__top">
                <span className="format-card__index">02 / Watch</span>
                <span className="format-card__kind">Drama</span>
              </div>
              <h3 className="format-card__title">Drama for Every Night</h3>
              <p className="format-card__copy">
                Pilih kisah yang dekat dengan kehidupan, penuh emosi, konflik,
                dan momen yang membuat penasaran.
              </p>
            </div>
          </article>

          <article className="format-card">
            <img
              className="format-card__media"
              src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1000&q=85"
              alt="Buku yang mewakili kategori manga"
              loading="lazy"
            />
            <div className="format-card__body">
              <div className="format-card__top">
                <span className="format-card__index">03 / Read</span>
                <span className="format-card__kind">Manga</span>
              </div>
              <h3 className="format-card__title">Turn the Page</h3>
              <p className="format-card__copy">
                Baca manga favorit dalam pengalaman digital yang ringkas, mudah
                dijelajahi, dan nyaman untuk sesi membaca panjang.
              </p>
            </div>
          </article>

          <article className="format-card">
            <img
              className="format-card__media"
              src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=85"
              alt="Koleksi buku yang mewakili light novel"
              loading="lazy"
            />
            <div className="format-card__body">
              <div className="format-card__top">
                <span className="format-card__index">04 / Read</span>
                <span className="format-card__kind">Light Novel</span>
              </div>
              <h3 className="format-card__title">Words Become Worlds</h3>
              <p className="format-card__copy">
                Masuk lebih dalam ke cerita melalui narasi dan dunia yang
                berkembang halaman demi halaman.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="section about" id="about">
        <div className="about__art" data-depth="0.35" aria-hidden="true">
          <span className="about__ring" />
          <span className="about__ring about__ring--2" />
        </div>

        <div className="about__copy" data-reveal>
          <p className="eyebrow">The FlipPlay idea</p>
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

          <div className="about__points">
            <div className="about__point">
              <p className="about__point-num">01</p>
              <p className="about__point-label">Simple discovery</p>
            </div>
            <div className="about__point about__point--dark">
              <p className="about__point-num">02</p>
              <p className="about__point-label">One entertainment space</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="contact">
        <div className="contact" data-reveal>
          <div className="contact__head">
            <p className="eyebrow">Stay in the loop</p>
            <h2 className="section__title">Punya cerita untuk FlipPlay?</h2>
            <p className="section__lede">
              Kirimkan pesan atau ide Anda. Form ini menjadi titik awal
              interaksi pengguna pada landing page FlipPlay.
            </p>
          </div>

          <form className="contact__form" onSubmit={handleContactSubmit}>
            <label className="contact__field">
              <span className="contact__label">Nama</span>
              <input
                className="contact__input"
                id="name"
                name="name"
                type="text"
                placeholder="Nama Anda"
                required
              />
            </label>

            <label className="contact__field">
              <span className="contact__label">Email</span>
              <input
                className="contact__input"
                id="email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                required
              />
            </label>

            <label className="contact__field contact__field--full">
              <span className="contact__label">Apa yang ingin Anda sampaikan?</span>
              <select className="contact__input" id="category" name="category">
                <option value="feedback">Feedback</option>
                <option value="content">Saran konten</option>
                <option value="collaboration">Kolaborasi</option>
              </select>
            </label>

            <label className="contact__field contact__field--full">
              <span className="contact__label">Pesan</span>
              <textarea
                className="contact__input contact__textarea"
                id="message"
                name="message"
                rows={5}
                placeholder="Tulis pesan Anda..."
                required
              />
            </label>

            <div className="contact__field contact__field--full">
              <button className="btn btn--brass contact__submit" type="submit">
                Kirim pesan →
              </button>
              {contactStatus && (
                <p className="contact__status" role="status" aria-live="polite">
                  {contactStatus}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
