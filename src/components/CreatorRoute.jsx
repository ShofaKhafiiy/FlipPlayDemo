import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CreatorRoute({ children }) {
  const { isAuthenticated, canAccessCreatorStudio, sessionMessage } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          notice: sessionMessage
            ? null
            : {
                type: 'warning',
                text: 'Silakan login terlebih dahulu untuk membuka Creator Studio.',
              },
        }}
      />
    );
  }

  if (!canAccessCreatorStudio) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          notice: {
            type: 'error',
            text: 'Akses ditolak: Creator Studio hanya untuk akun creator atau admin. Silakan login dengan akun creator.',
          },
        }}
      />
    );
  }

  return children;
}