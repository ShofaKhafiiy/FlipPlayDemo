export function extractErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!error) return fallback;

  if (!error.response) {
    return 'Tidak dapat terhubung ke server API. Pastikan backend Laravel sedang berjalan.';
  }

  const { status, data } = error.response;

  if (data?.message && typeof data.message === 'string') {
    if (status === 403) {
      return `Akses ditolak (403): ${data.message}`;
    }
    return data.message;
  }

  if (status === 401) return 'Sesi tidak valid atau kredensial salah (401).';
  if (status === 403) return 'Akses ditolak (403): Anda tidak memiliki izin untuk aksi ini.';
  if (status === 404) return 'Data tidak ditemukan (404).';
  if (status === 409) return 'Data sudah ada atau terjadi konflik (409).';
  if (status === 422) return 'Mohon periksa kembali input yang belum valid.';
  if (status === 429) return 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.';
  if (status >= 500) return 'Terjadi kesalahan pada server (500).';

  return fallback;
}

/**
 * Mengubah response validation error Laravel:
 * { errors: { title: ["Judul wajib diisi."], ... } }
 * menjadi map datar: { title: "Judul wajib diisi." }
 */
export function extractFieldErrors(error) {
  const rawErrors = error?.response?.data?.errors;
  if (!rawErrors || typeof rawErrors !== 'object') return {};

  return Object.entries(rawErrors).reduce((acc, [field, messages]) => {
    if (Array.isArray(messages) && messages.length > 0) {
      acc[field] = messages[0];
    } else if (typeof messages === 'string') {
      acc[field] = messages;
    }
    return acc;
  }, {});
}