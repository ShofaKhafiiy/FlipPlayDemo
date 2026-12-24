import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();
  const sectionLink = (hash) => (location.pathname === '/' ? hash : `/${hash}`);

  return (
    <footer className="site-footer">
      <p className="site-footer__brand">
        Flip<span>Play</span>
      </p>
      <p className="site-footer__tagline">Watch it. Read it. Live it.</p>
      <nav className="site-footer__links" aria-label="Navigasi footer">
        <Link to="/">Beranda</Link>
        <a href={sectionLink('#explore')}>Jelajahi</a>
        <Link to="/vibe-grid">Vibe Grid</Link>
        <a href={sectionLink('#contact')}>Kontak</a>
      </nav>
      <p className="site-footer__licence">© 2026 FlipPlay · Data dari Kitsu</p>
    </footer>
  );
}
