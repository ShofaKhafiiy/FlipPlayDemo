export const STORAGE_KEYS = {
  TOKEN: 'flipplay_token',
  ROLE: 'flipplay_role',
  USER: 'flipplay_user',
};

export function getStoredToken() {
  return localStorage.getItem(STORAGE_KEYS.TOKEN);
}

export function getStoredRole() {
  return localStorage.getItem(STORAGE_KEYS.ROLE);
}

export function getStoredUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveStoredAuth({ token, user }) {
  localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  localStorage.setItem(STORAGE_KEYS.ROLE, user?.role || '');
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user || null));
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.ROLE);
  localStorage.removeItem(STORAGE_KEYS.USER);
}