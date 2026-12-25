import { useEffect, useRef, useState } from 'react';
import {
  createMedia,
  deleteMedia,
  fetchMediaList,
  updateMedia,
} from '../api/mediaService';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, extractFieldErrors } from '../utils/errors';

const INITIAL_FORM = {
  title: '',
  type: 'Anime',
  genre: '',
  format: 'TV',
  year: '',
  synopsis: '',
  site_url: '',
  cover_image: null,
};

export default function CreatorStudioPage() {
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [previewUrl, setPreviewUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchMediaList()
      .then((list) => {
        if (active) setItems(list);
      })
      .catch((error) => {
        if (active) setFeedback({ type: 'error', text: extractErrorMessage(error) });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const resetForm = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setPreviewUrl('');
    setFieldErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setForm((prev) => ({ ...prev, cover_image: file }));
    setFieldErrors((prev) => ({ ...prev, cover_image: '' }));

    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(editingItem?.cover_url || '');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      type: item.type || 'Anime',
      genre: item.genre || '',
      format: item.format || '',
      year: item.year ?? '',
      synopsis: item.synopsis || '',
      site_url: item.site_url || '',
      cover_image: null,
    });
    setPreviewUrl(item.cover_url || '');
    setFieldErrors({});
    setFeedback(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFeedback(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('type', form.type);
      formData.append('genre', form.genre);
      if (form.format) formData.append('format', form.format);
      if (form.year !== '' && form.year !== null) formData.append('year', String(form.year));
      if (form.synopsis) formData.append('synopsis', form.synopsis);
      if (form.site_url) formData.append('site_url', form.site_url);
      if (form.cover_image instanceof File) {
        formData.append('cover_image', form.cover_image);
      }

      if (editingItem) {
        const updated = await updateMedia(editingItem.id, formData);
        setItems((prev) =>
          prev.map((row) => (row.id === editingItem.id ? updated : row))
        );
        setFeedback({ type: 'success', text: `Konten "${updated.title}" berhasil diperbarui.` });
      } else {
        const created = await createMedia(formData);
        setItems((prev) => [created, ...prev]);
        setFeedback({ type: 'success', text: `Konten "${created.title}" berhasil ditambahkan.` });
      }

      resetForm();
    } catch (error) {
      setFieldErrors(extractFieldErrors(error));
      setFeedback({ type: 'error', text: extractErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(`Hapus konten "${item.title}"?`);
    if (!confirmed) return;

    setDeletingId(item.id);
    setFeedback(null);
    try {
      await deleteMedia(item.id);
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      if (editingItem?.id === item.id) {
        resetForm();
      }
      setFeedback({ type: 'success', text: `Konten "${item.title}" berhasil dihapus.` });
    } catch (error) {
      setFeedback({ type: 'error', text: extractErrorMessage(error) });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main id="konten">
      <section className="page-head">
        <div className="ambient-orb ambient-orb--brass" data-depth="0.32" aria-hidden="true" />
        <div className="ambient-orb ambient-orb--ember" data-depth="0.2" aria-hidden="true" />
        <p className="eyebrow" data-reveal="down">Ruang Kreator</p>
        <h1 data-reveal="up" data-depth="0.12">Creator Studio</h1>
        <p data-reveal="up">
          Tambah, perbarui, upload cover (FormData), dan hapus konten FlipPlay.
        </p>
      </section>

      <section className="section">
        <AlertBanner
          type={feedback?.type}
          message={feedback?.text}
          onClose={() => setFeedback(null)}
        />

        <div className="studio-layout">
          <div className="studio-card" data-reveal="left">
            <h2>{editingItem ? `Edit: ${editingItem.title}` : 'Tambah Konten Baru'}</h2>

            <form className="form-stack" onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label className="field__label" htmlFor="title">
                  Judul
                </label>
                <input
                  className="field__input"
                  id="title"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.title)}
                  disabled={isSubmitting}
                />
                {fieldErrors.title && <small className="field-error">{fieldErrors.title}</small>}
              </div>

              <div className="form-row">
                <div className="field">
                  <label className="field__label" htmlFor="type">
                    Tipe
                  </label>
                  <select
                    className="select"
                    id="type"
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.type)}
                    disabled={isSubmitting}
                  >
                    <option value="Anime">Anime</option>
                    <option value="Manga">Manga</option>
                    <option value="Drama">Drama</option>
                    <option value="Light Novel">Light Novel</option>
                  </select>
                  {fieldErrors.type && <small className="field-error">{fieldErrors.type}</small>}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="format">
                    Format
                  </label>
                  <input
                    className="field__input"
                    id="format"
                    name="format"
                    type="text"
                    placeholder="TV / OVA / Volume"
                    value={form.format}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.format)}
                    disabled={isSubmitting}
                  />
                  {fieldErrors.format && (
                    <small className="field-error">{fieldErrors.format}</small>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label className="field__label" htmlFor="genre">
                    Genre
                  </label>
                  <input
                    className="field__input"
                    id="genre"
                    name="genre"
                    type="text"
                    placeholder="Fantasy, Adventure"
                    value={form.genre}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.genre)}
                    disabled={isSubmitting}
                    required
                  />
                  {fieldErrors.genre && <small className="field-error">{fieldErrors.genre}</small>}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="year">
                    Tahun (opsional)
                  </label>
                  <input
                    className="field__input"
                    id="year"
                    name="year"
                    type="number"
                    min="1950"
                    max="2100"
                    placeholder="2026"
                    value={form.year}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.year)}
                    disabled={isSubmitting}
                  />
                  {fieldErrors.year && <small className="field-error">{fieldErrors.year}</small>}
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="site_url">
                  URL Situs Resmi (opsional)
                </label>
                <input
                  className="field__input"
                  id="site_url"
                  name="site_url"
                  type="url"
                  placeholder="https://contoh.com"
                  value={form.site_url}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.site_url)}
                  disabled={isSubmitting}
                />
                {fieldErrors.site_url && (
                  <small className="field-error">{fieldErrors.site_url}</small>
                )}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="synopsis">
                  Sinopsis (opsional)
                </label>
                <textarea
                  className="field__input studio-textarea"
                  id="synopsis"
                  name="synopsis"
                  rows={4}
                  value={form.synopsis}
                  onChange={handleChange}
                  aria-invalid={Boolean(fieldErrors.synopsis)}
                  disabled={isSubmitting}
                />
                {fieldErrors.synopsis && (
                  <small className="field-error">{fieldErrors.synopsis}</small>
                )}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="cover_image">
                  Cover Gambar (JPG, PNG, WEBP, maks. 2 MB)
                </label>
                <input
                  ref={fileInputRef}
                  className="field__input"
                  id="cover_image"
                  name="cover_image"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  aria-invalid={Boolean(fieldErrors.cover_image)}
                  disabled={isSubmitting}
                />
                {fieldErrors.cover_image && (
                  <small className="field-error">{fieldErrors.cover_image}</small>
                )}

                {previewUrl && (
                  <div className="preview-box">
                    <img src={previewUrl} alt="Preview cover" />
                  </div>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn--brass" disabled={isSubmitting}>
                  {isSubmitting
                    ? editingItem
                      ? 'Menyimpan Perubahan...'
                      : 'Mengunggah...'
                    : editingItem
                      ? 'Simpan Perubahan'
                      : 'Tambah Konten'}
                </button>

                {editingItem && (
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={resetForm}
                    disabled={isSubmitting}
                  >
                    Batal Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="studio-card" data-reveal="right">
            <h2>Daftar Konten ({items.length})</h2>

            {isLoading ? (
              <LoadingSpinner label="Memuat daftar konten..." />
            ) : items.length === 0 ? (
              <p className="status">Belum ada konten. Tambahkan lewat form di samping.</p>
            ) : (
              <div className="studio-list" data-stagger="55">
                {items.map((item) => (
                  <div key={item.id} className="studio-item" data-reveal="up">
                    <div className="studio-thumb">
                      {item.cover_url ? (
                        <img src={item.cover_url} alt={item.title} />
                      ) : (
                        <span>N/A</span>
                      )}
                    </div>

                    <div className="studio-info">
                      <strong>{item.title}</strong>
                      <small>
                        {item.type} {item.format ? `• ${item.format}` : ''}
                      </small>
                      {item.cover_url && (
                        <a
                          href={item.cover_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-link"
                        >
                          Lihat File Cover
                        </a>
                      )}
                    </div>

                    <div className="studio-actions">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => handleEdit(item)}
                        disabled={isSubmitting || deletingId === item.id}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => handleDelete(item)}
                        disabled={isSubmitting || deletingId === item.id}
                      >
                        {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
