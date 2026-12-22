import api from './client';

/**
 * Menormalkan format respons auth Laravel (access_token atau token)
 * sehingga tetap kompatibel dengan variasi respons Modul 5.
 */
function normalizeAuthPayload(payload) {
  const root = payload?.data && !payload?.access_token && !payload?.token
    ? payload.data
    : payload;

  const token = root?.access_token || root?.token || null;
  const user = root?.user || null;
  return { token, user, raw: payload };
}

export async function registerRequest(values) {
  const { data } = await api.post('/auth/register', values);
  return normalizeAuthPayload(data);
}

export async function loginRequest(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return normalizeAuthPayload(data);
}

export async function meRequest() {
  const { data } = await api.get('/auth/me');
  return data?.data || data?.user || data;
}

export async function logoutRequest() {
  const { data } = await api.post('/auth/logout');
  return data;
}