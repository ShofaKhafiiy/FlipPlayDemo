import { useState } from 'react';

export default function BookCard({ item, onOpen, footer }) {
  const [imgError, setImgError] = useState(false);
  const imageUrl = !imgError ? item.cover_url || item.cover_image_url || null : null;

  return (
    <article className="book" data-reveal="up" data-tilt>
      <button type="button" className="book__open" onClick={() => onOpen?.(item)}>
        <span className="book__cover">
          {imageUrl ? (
            <span className="book__cover-inner">
              <img
                className="book__cover-img"
                src={imageUrl}
                alt={`Cover ${item.title}`}
                loading="lazy"
                onError={() => setImgError(true)}
              />
            </span>
          ) : (
            <span className="book__cover-placeholder">{item.title}</span>
          )}
          <span className="book__spine" aria-hidden="true" />
          <span className="book__kind">{item.type || 'Media'}</span>
          {typeof item.collected_count === 'number' && (
            <span className="book__rating">{item.collected_count} simpan</span>
          )}
        </span>
        <span className="book__title">{item.title}</span>
        <span className="book__meta">
          {item.type || 'Media'}
          {item.format ? ` · ${item.format}` : ''}
        </span>
      </button>
      {footer && <div className="book__footer">{footer}</div>}
    </article>
  );
}
