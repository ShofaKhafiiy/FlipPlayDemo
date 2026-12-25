import api from './client';

/**
 * Menormalkan array media dari Laravel API Resource (baik dengan atau tanpa wrapper `data`).
 */
export function unwrapList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export function unwrapItem(payload) {
  if (payload?.data && !Array.isArray(payload.data)) return payload.data;
  return payload;
}

export async function fetchMediaList(params = {}) {
  const { data } = await api.get('/media', { params });
  return unwrapList(data);
}

export async function fetchMediaDetail(id) {
  const { data } = await api.get(`/media/${id}`);
  return unwrapItem(data);
}

export async function createMedia(formData) {
  const { data } = await api.post('/creator-studio/media', formData);
  return unwrapItem(data);
}

/**
 * Menggunakan POST + _method=PUT agar PHP tetap memproses file upload pada $_FILES.
 */
export async function updateMedia(id, formData) {
  if (!formData.has('_method')) {
    formData.append('_method', 'PUT');
  }
  const { data } = await api.post(`/creator-studio/media/${id}`, formData);
  return unwrapItem(data);
}

export async function deleteMedia(id) {
  const { data } = await api.delete(`/creator-studio/media/${id}`);
  return data;
}

export async function fetchUserCollection(userId) {
  const { data } = await api.get(`/users/${userId}/collection`);
  const collection = data?.data?.collection ?? data?.collection;
  if (Array.isArray(collection)) return collection;
  return unwrapList(data);
}

export async function addToCollection(userId, mediaId) {
  const { data } = await api.post(`/users/${userId}/collection`, {
    media_id: mediaId,
  });
  return data;
}

export async function removeFromCollection(userId, mediaId) {
  const { data } = await api.delete(`/users/${userId}/collection/${mediaId}`);
  return data;
}