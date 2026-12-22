import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();
  const sectionLink = (hash) => (location.pathname === '/' ? hash : `/${hash}`);

  return (
    <footer className="site-footer">
      <p className="site-footer__brand">
        Flip<span>Play</span>
      </p>
      <p className="site-footer__tagline">Watch. Read. Repeat.</p>
      <nav className="site-footer__links" aria-label="Navigasi footer">
        <Link to="/">Home</Link>
        <a href={sectionLink('#explore')}>Explore</a>
        <Link to="/vibe-grid">Vibe Grid</Link>
        <a href={sectionLink('#contact')}>Contact</a>
      </nav>
      <p className="site-footer__licence">© 2026 FlipPlay · Data dari Kitsu</p>
    </footer>
  );
}
