import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const {
    isAuthenticated,
    canAccessCreatorStudio,
    user,
    role,
    logout,
    isLoggingOut,
  } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const videoRef = useRef(null);
  const navRef = useRef(null);
  const location = useLocation();
  const routeKey = `${location.pathname}${location.hash}`;
  const [lastRouteKey, setLastRouteKey] = useState(routeKey);

  if (routeKey !== lastRouteKey) {
    setLastRouteKey(routeKey);
    setIsOpen(false);
  }

  useEffect(() => {
    document.body.classList.toggle('nav-open', isOpen);
    return () => document.body.classList.remove('nav-open');
  }, [isOpen]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeydown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 900) setIsOpen(false);
    };
    const onOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('pointerdown', onOutside);
    return () => {
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerdown', onOutside);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || video.dataset.loaded === 'true') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const loadVideo = () => {
      if (video.dataset.loaded === 'true') return;
      video.dataset.loaded = 'true';

      const webm = document.createElement('source');
      webm.src = '/assets/nav-loop.webm';
      webm.type = 'video/webm';
      video.appendChild(webm);

      const mp4 = document.createElement('source');
      mp4.src = '/assets/nav-loop.mp4';
      mp4.type = 'video/mp4';
      video.appendChild(mp4);

      video.load();
      if (!reduced) video.play().catch(() => {});
    };

    const id = window.setTimeout(loadVideo, 400);
    return () => window.clearTimeout(id);
  }, []);

  const sectionLink = (hash) => (location.pathname === '/' ? hash : `/${hash}`);

  return (
    <header
      ref={navRef}
      className={`nav${isScrolled ? ' is-scrolled' : ''}${isOpen ? ' is-open' : ''}`}
      data-nav
    >
      <video
        ref={videoRef}
        className="nav__video"
        poster="/assets/nav-poster.jpg"
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        aria-hidden="true"
      />
      <div className="nav__scrim" aria-hidden="true" />

      <div className="nav__inner">
        <Link className="nav__brand" to="/">
          <span className="nav__brand-mark">FL</span>
          <span>
            FlipPlay
            <em>Watch · Read · Live</em>
          </span>
        </Link>

        <nav className="nav__links" id="nav-links" aria-label="Navigasi Utama">
          <NavLink
            className={({ isActive }) =>
              `nav__link${isActive && !location.hash ? ' is-active' : ''}`
            }
            to="/"
            end
          >
            Beranda
          </NavLink>
          <a className="nav__link" href={sectionLink('#explore')}>
            Jelajahi
          </a>
          <a className="nav__link" href={sectionLink('#about')}>
            Tentang
          </a>
          <a className="nav__link" href={sectionLink('#contact')}>
            Kontak
          </a>
          <NavLink
            className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
            to="/vibe-grid"
          >
            Vibe Grid
          </NavLink>
          {canAccessCreatorStudio && (
            <NavLink
              className={({ isActive }) =>
                `nav__link nav__link--accent${isActive ? ' is-active' : ''}`
              }
              to="/creator-studio"
            >
              Creator Studio
            </NavLink>
          )}

          <div className="nav__auth">
            {isAuthenticated ? (
              <>
                <span className="nav__user">
                  {user?.name || 'Pengguna'} ({role || 'user'})
                </span>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={logout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? 'Keluar...' : 'Logout'}
                </button>
              </>
            ) : (
              <>
                <NavLink className="btn btn--ghost btn--sm" to="/login">
                  Login
                </NavLink>
                <NavLink className="btn btn--brass btn--sm" to="/register">
                  Daftar
                </NavLink>
              </>
            )}
          </div>
        </nav>

        <button
          className="nav__toggle"
          type="button"
          aria-expanded={isOpen}
          aria-controls="nav-links"
          aria-label={isOpen ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span className="nav__toggle-bar" />
          <span className="nav__toggle-bar" />
        </button>
      </div>
    </header>
  );
}
