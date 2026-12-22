import { useEffect, useMemo, useRef, useState } from 'react';
import { addToCollection, fetchMediaList } from '../api/mediaService';
import AlertBanner from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../utils/errors';
import { SORT } from '../vibegrid/config/kitsu';
import { ALL_AURA_ID, AURAS, getAuraLabel } from '../vibegrid/modules/auraMapper';
import { collectCategories, filterMedia } from '../vibegrid/modules/filter';
import { fetchCatalog } from '../vibegrid/services/mediaService';
import { bookStyle, formatRating } from '../vibegrid/utils';

function normalizeLocalMedia(item) {
  const rawType = String(item?.type || 'Anime').toLowerCase();
  const kind = rawType.includes('manga') || rawType.includes('novel') ? 'manga' : 'anime';
  const categories = item?.genre
    ? String(item.genre)
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
    : [];

  return {
    id: `local-${item.id}`,
    localId: item.id,
    source: 'local',
    slug: `local-${item.id}`,
    kind,
    kindLabel: item.type || 'FlipPlay',
    subtype: String(item.format || '').toLowerCase(),
    subtypeLabel: item.format || '',
    title: item.title || 'Tanpa judul',
    titleJa: '',
    synopsis: item.synopsis || '',
    poster: item.cover_url || item.cover_image_url || '',
    year: item.year ? String(item.year) : '',
    rating: Number.isFinite(Number(item.average_score)) && Number(item.average_score) > 0
      ? Number(item.average_score) / 10
      : null,
    episodes: item.episodes ? Number(item.episodes) : null,
    chapters: item.chapters ? Number(item.chapters) : null,
    categories,
    url: item.site_url || '',
    collected_count: typeof item.collected_count === 'number' ? item.collected_count : 0,
  };
}

const KIND_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'anime', label: 'Anime' },
  { value: 'manga', label: 'Manga' },
];

const AURA_OPTIONS = [{ id: ALL_AURA_ID, label: 'Semua Vibes', hint: '' }, ...AURAS];

function parseBookStyle(item) {
  const raw = bookStyle(item);
  const styleObj = {};
  raw.split(';').forEach((pair) => {
    const [k, v] = pair.split(':');
    if (k && v) styleObj[k.trim()] = v.trim();
  });
  return styleObj;
}

function dedupe(items) {
  const seen = new Set();
  return items.filter((item) => {
    const id = item?.id ?? item?.slug ?? item?.title;
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export default function VibeGridPage() {
  const { isAuthenticated, user } = useAuth();
  const dialogRef = useRef(null);
  const requestIdRef = useRef(0);

  const [items, setItems] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [auraId, setAuraId] = useState(ALL_AURA_ID);
  const [category, setCategory] = useState('all');
  const [kind, setKind] = useState('all');
  const [sort, setSort] = useState('popular');
  const [nextOffset, setNextOffset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAppending, setIsAppending] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [status, setStatus] = useState('Membuka katalog…');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeItem, setActiveItem] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Debounce pencarian 350ms persis seperti vibe-grid.js asli
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    const controller = new AbortController();

    const localParams = query ? { title: query } : {};

    Promise.allSettled([
      fetchMediaList(localParams),
      fetchCatalog({
        kind,
        query,
        sort: SORT[sort] || SORT.popular,
        limit: 20,
        offset: 0,
        signal: controller.signal,
      }),
    ])
      .then(([localRes, kitsuRes]) => {
        if (requestId !== requestIdRef.current) return;

        const localItems =
          localRes.status === 'fulfilled' && Array.isArray(localRes.value)
            ? localRes.value.map(normalizeLocalMedia)
            : [];

        const kitsuOk = kitsuRes.status === 'fulfilled';
        const kitsuItems = kitsuOk
          ? Array.isArray(kitsuRes.value)
            ? kitsuRes.value
            : kitsuRes.value?.items || []
          : [];
        const offsetVal =
          kitsuOk && !Array.isArray(kitsuRes.value)
            ? (kitsuRes.value?.nextOffset ?? null)
            : null;

        if (!kitsuOk && localItems.length === 0) {
          setItems([]);
          setNextOffset(null);
          setErrorMsg('Gagal memuat katalog dari Kitsu.');
          setStatus('Koneksi bermasalah. Coba lagi.');
          return;
        }

        // Item buatan creator/admin di FlipPlay API ditampilkan di depan bersama katalog Kitsu
        setItems(dedupe([...localItems, ...kitsuItems]));
        setNextOffset(offsetVal);
        setErrorMsg('');
        setStatus(
          !kitsuOk
            ? 'Menampilkan katalog FlipPlay (Kitsu sedang tidak dapat diakses).'
            : localItems.length > 0
              ? `Kitsu + ${localItems.length} judul FlipPlay`
              : ''
        );
      })
      .finally(() => {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [kind, query, sort, reloadTick]);

  const handleAddCollection = async (localMediaId) => {
    if (!user?.id || !localMediaId) return;
    setSavingId(localMediaId);
    setFeedback(null);
    try {
      await addToCollection(user.id, localMediaId);
      setFeedback({ type: 'success', text: 'Berhasil ditambahkan ke koleksi Anda.' });
    } catch (error) {
      setFeedback({ type: 'error', text: extractErrorMessage(error) });
    } finally {
      setSavingId(null);
    }
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeItem) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeItem]);

  const categories = useMemo(() => (collectCategories(items) || []).slice(0, 12), [items]);
  const activeCategory = category !== 'all' && !categories.includes(category) ? 'all' : category;

  const filteredItems = useMemo(
    () =>
      filterMedia(items, {
        query,
        auraId,
        category: activeCategory,
        kind,
      }) || [],
    [items, query, auraId, activeCategory, kind]
  );

  const handleLoadMore = async () => {
    if (isLoading || isAppending || nextOffset === null) return;
    const requestId = ++requestIdRef.current;
    setIsAppending(true);
    setStatus('Menambah judul…');

    try {
      const result = await fetchCatalog({
        kind,
        query,
        sort: SORT[sort] || SORT.popular,
        limit: 20,
        offset: nextOffset,
      });
      if (requestId !== requestIdRef.current) return;
      const moreItems = Array.isArray(result) ? result : result?.items || [];
      const offsetVal = Array.isArray(result) ? null : (result?.nextOffset ?? null);
      setItems((prev) => dedupe([...prev, ...moreItems]));
      setNextOffset(offsetVal);
      setStatus('');
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setNextOffset(null);
      setStatus('Gagal menambah judul. Coba lagi.');
      console.warn('Gagal menambah judul:', error);
    } finally {
      if (requestId === requestIdRef.current) {
        setIsAppending(false);
      }
    }
  };

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMsg('');
    setStatus('Membuka katalog…');
    setReloadTick((t) => t + 1);
  };

  const emptyMessage = () => {
    if (query) return `Tidak ada hasil untuk “${query}”.`;
    if (auraId !== ALL_AURA_ID) return `Tidak ada judul untuk vibe ${getAuraLabel(auraId)}.`;
    if (activeCategory !== 'all') return 'Tidak ada judul di kategori ini.';
    return 'Belum ada judul di katalog ini.';
  };

  return (
    <main id="konten">
      <section className="page-head">
        <p className="eyebrow">The Vibe Grid</p>
        <h1>Katalog Anime &amp; Manga</h1>
        <p>
          Cari judul, pilih jenis, saring kategori, lalu tentukan urutan rak.
          Tekan sebuah kartu untuk melihat detail.
        </p>
      </section>

      <section className="section library" id="katalog">
        <div className="library-toolbar">
          <label className="field">
            <span className="field__label">Cari judul</span>
            <input
              className="field__input"
              type="search"
              placeholder="Cari judul atau genre…"
              autoComplete="off"
              value={searchInput}
              onChange={(e) => {
                setIsLoading(true);
                setErrorMsg('');
                setStatus('Membuka katalog…');
                setSearchInput(e.target.value);
              }}
            />
          </label>

          <div className="field">
            <span className="field__label">Jenis</span>
            <div className="chips" role="group" aria-label="Jenis judul">
              {KIND_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  className={`chip${kind === opt.value ? ' is-active' : ''}`}
                  type="button"
                  aria-pressed={kind === opt.value}
                  onClick={() => {
                    setIsLoading(true);
                    setErrorMsg('');
                    setStatus('Membuka katalog…');
                    setKind(opt.value);
                    setCategory('all');
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span className="field__label">Urutkan</span>
            <select
              className="select"
              value={sort}
              onChange={(e) => {
                setIsLoading(true);
                setErrorMsg('');
                setStatus('Membuka katalog…');
                setSort(e.target.value);
              }}
            >
              <option value="popular">Paling ramai</option>
              <option value="rating">Rating tertinggi</option>
              <option value="newest">Terbaru</option>
            </select>
          </label>
        </div>

        <div className="library-vibes">
          <span className="field__label">Vibe</span>
          <div className="chips chips--aura" role="group" aria-label="Filter aura">
            {AURA_OPTIONS.map(({ id, label, hint }) => (
              <button
                key={id}
                type="button"
                className={`chip${auraId === id ? ' is-active' : ''}`}
                title={hint || undefined}
                aria-pressed={auraId === id}
                onClick={() => setAuraId(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <AlertBanner
          type={feedback?.type}
          message={feedback?.text}
          onClose={() => setFeedback(null)}
        />

        <div className="library-meta">
          <p className="result-count">
            {!isLoading && !errorMsg ? `${filteredItems.length} judul` : ''}
          </p>
          <p className="status" role="status" aria-live="polite">
            {status}
          </p>
        </div>

        {categories.length > 0 && (
          <div className="chips chips--categories" role="group" aria-label="Kategori">
            <button
              type="button"
              className={`chip${activeCategory === 'all' ? ' is-active' : ''}`}
              aria-pressed={activeCategory === 'all'}
              onClick={() => setCategory('all')}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip${activeCategory === cat ? ' is-active' : ''}`}
                aria-pressed={activeCategory === cat}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="book-grid" aria-live="polite" aria-busy={isLoading ? 'true' : 'false'}>
          {isLoading ? (
            Array.from({ length: 8 }, (_, idx) => (
              <div key={idx} className="skeleton-card" aria-hidden="true">
                <div className="skeleton skeleton--cover" />
                <div className="skeleton skeleton--line" />
                <div className="skeleton skeleton--line skeleton--short" />
              </div>
            ))
          ) : errorMsg ? (
            <div className="notice">
              <p>{errorMsg}</p>
              <button type="button" className="btn btn--ghost notice__retry" onClick={handleRetry}>
                Coba lagi
              </button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="notice">
              <p>{emptyMessage()}</p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const meta = [item.kindLabel, item.year].filter(Boolean).join(' · ');
              return (
                <article key={item.id} className="book" style={parseBookStyle(item)}>
                  <button
                    className="book__open"
                    type="button"
                    aria-label={`Lihat detail ${item.title}`}
                    onClick={() => setActiveItem(item)}
                  >
                    <span className="book__cover">
                      <span
                        className="book__cover-inner"
                        style={item.poster ? { backgroundImage: `url('${item.poster}')` } : undefined}
                      />
                      <span className="book__spine" />
                      <span className="book__kind">{item.kindLabel}</span>
                      {item.rating ? (
                        <span className="book__rating">{formatRating(item.rating)}</span>
                      ) : null}
                    </span>
                    <span className="book__title">{item.title}</span>
                    <span className="book__meta">{meta}</span>
                  </button>
                </article>
              );
            })
          )}
        </div>

        <div className="library-more">
          {nextOffset !== null && !isLoading && !errorMsg && (
            <button
              className="btn btn--ghost"
              type="button"
              disabled={isAppending}
              onClick={handleLoadMore}
            >
              {isAppending ? 'Memuat…' : 'Muat lebih banyak'}
            </button>
          )}
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className="modal"
        aria-labelledby="modal-title"
        onClose={() => setActiveItem(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setActiveItem(null);
        }}
      >
        {activeItem && (
          <div className="modal__panel">
            <button
              className="modal__close"
              type="button"
              aria-label="Tutup detail"
              onClick={() => setActiveItem(null)}
            >
              ×
            </button>
            <div
              className="modal__poster"
              style={activeItem.poster ? { backgroundImage: `url('${activeItem.poster}')` } : undefined}
              aria-hidden="true"
            />
            <div className="modal__body">
              <h2 className="modal__title" id="modal-title">
                {activeItem.title}
              </h2>
              <p className="modal__meta">
                {[
                  activeItem.kindLabel,
                  activeItem.subtypeLabel,
                  activeItem.year,
                  activeItem.rating ? `★ ${formatRating(activeItem.rating)}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {activeItem.categories?.length > 0 && (
                <div className="modal__categories">
                  {activeItem.categories.map((cat) => (
                    <span key={cat} className="chip chip--static">
                      {cat}
                    </span>
                  ))}
                </div>
              )}
              <p className="modal__synopsis">
                {activeItem.synopsis || 'Belum ada sinopsis untuk judul ini.'}
              </p>
              <div className="modal__actions">
                {activeItem.source === 'local' && isAuthenticated && (
                  <button
                    type="button"
                    className="btn btn--brass"
                    onClick={() => handleAddCollection(activeItem.localId)}
                    disabled={savingId === activeItem.localId}
                  >
                    {savingId === activeItem.localId ? 'Menyimpan…' : '+ Simpan ke Koleksi'}
                  </button>
                )}
                {activeItem.url && (
                  <a
                    className={activeItem.source === 'local' && isAuthenticated ? 'btn btn--ghost' : 'btn btn--brass'}
                    href={activeItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {activeItem.source === 'local' ? 'Situs Resmi' : 'Buka di Kitsu'}
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
