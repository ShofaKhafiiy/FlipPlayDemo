import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUnauthorizedHandler } from '../api/client';
import {
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../api/authService';
import {
  clearStoredAuth,
  getStoredRole,
  getStoredToken,
  getStoredUser,
  saveStoredAuth,
} from '../utils/storage';

const AuthContext = createContext(null);
const CREATOR_ROLES = new Set(['creator', 'admin']);

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [role, setRole] = useState(() => getStoredRole() || getStoredUser()?.role || '');
  const [sessionMessage, setSessionMessage] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const clearLocalSession = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
    setRole('');
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage(null);
  }, []);

  // Daftarkan handler global 401 ke Axios interceptor
  useEffect(() => {
    registerUnauthorizedHandler((message) => {
      clearLocalSession();
      setSessionMessage({ type: 'warning', text: message });
      navigate('/login', { replace: true });
    });

    return () => registerUnauthorizedHandler(null);
  }, [clearLocalSession, navigate]);

  const applyAuthSession = useCallback(({ token: nextToken, user: nextUser }) => {
    if (!nextToken) {
      throw new Error('Respons server tidak menyertakan token JWT.');
    }
    saveStoredAuth({ token: nextToken, user: nextUser });
    setToken(nextToken);
    setUser(nextUser);
    setRole(nextUser?.role || '');
    setSessionMessage(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await loginRequest(credentials);
    applyAuthSession(result);
    return result;
  }, [applyAuthSession]);

  const register = useCallback(async (payload) => {
    const result = await registerRequest(payload);
    // Sebagian API langsung mengembalikan token saat register, sebagian tidak.
    if (result.token) {
      applyAuthSession(result);
    }
    return result;
  }, [applyAuthSession]);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logoutRequest();
    } catch {
      // Tetap lanjut hapus token lokal walau server membalas 401 (misal token sudah expired)
    } finally {
      clearLocalSession();
      setSessionMessage({ type: 'info', text: 'Anda telah berhasil keluar.' });
      setIsLoggingOut(false);
      navigate('/login', { replace: true });
    }
  }, [clearLocalSession, navigate]);

  const value = useMemo(() => {
    const normalizedRole = (role || user?.role || '').toLowerCase();
    return {
      token,
      user,
      role: normalizedRole,
      isAuthenticated: Boolean(token),
      canAccessCreatorStudio: Boolean(token) && CREATOR_ROLES.has(normalizedRole),
      isLoggingOut,
      sessionMessage,
      clearSessionMessage,
      setSessionMessage,
      login,
      register,
      logout,
    };
  }, [
    token,
    user,
    role,
    isLoggingOut,
    sessionMessage,
    clearSessionMessage,
    login,
    register,
    logout,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipanggil di dalam <AuthProvider>.');
  return ctx;
}