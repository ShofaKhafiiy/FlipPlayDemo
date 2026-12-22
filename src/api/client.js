import axios from 'axios';
import { clearStoredAuth, getStoredToken } from '../utils/storage';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '');

let unauthorizedHandler = null;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    // Biarkan browser mengatur boundary multipart/form-data secara otomatis
    if (config.data instanceof FormData) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
      } else {
        delete config.headers['Content-Type'];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    const isAuthForm = /\/auth\/(login|register)(\?|$)/.test(url);
    const isLogoutCall = /\/auth\/logout(\?|$)/.test(url);

    if (status === 401 && !isAuthForm && !isLogoutCall) {
      clearStoredAuth();
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler(
          'Sesi Anda telah berakhir atau token tidak valid. Silakan login kembali.'
        );
      }
    }

    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };