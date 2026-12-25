import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import CreatorRoute from './components/CreatorRoute';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import CreatorStudioPage from './pages/CreatorStudioPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VibeGridPage from './pages/VibeGridPage';
import { initParallax } from './utils/parallax';

export default function App() {
  const location = useLocation();
  const stageRef = useRef(null);

  useEffect(() => {
    const cleanup = initParallax(stageRef.current || document);
    return cleanup;
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <div className="scroll-progress" data-scroll-progress aria-hidden="true" />
      <a className="skip-link" href="#konten">
        Lewati ke konten
      </a>
      <Navbar />
      <div key={location.pathname} ref={stageRef} className="page-enter">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/vibe-grid" element={<VibeGridPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/creator-studio"
            element={
              <CreatorRoute>
                <CreatorStudioPage />
              </CreatorRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
