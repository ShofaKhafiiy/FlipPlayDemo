import { Navigate, Route, Routes } from 'react-router-dom';
import CreatorRoute from './components/CreatorRoute';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import CreatorStudioPage from './pages/CreatorStudioPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VibeGridPage from './pages/VibeGridPage';

export default function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#konten">
        Lewati ke konten
      </a>
      <Navbar />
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
      <Footer />
    </div>
  );
}
