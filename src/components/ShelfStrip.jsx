import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ShelfStrip.css';

export default function ShelfStrip({ formats }) {
  const [active, setActive] = useState(0);
  const current = formats[active];

  return (
    <section className="fp-shelf container" aria-label="Pilih format cerita">
      <div className="fp-shelf__info" data-reveal="left" data-depth="0.16">
        <div className="fp-shelf__media" aria-hidden="true">
          {formats.map((format, index) => (
            <img
              key={format.kind}
              className={`fp-shelf__image${index === active ? ' is-active' : ''}`}
              src={format.image}
              alt=""
              onError={(e) => {
                e.currentTarget.style.visibility = 'hidden';
              }}
            />
          ))}
        </div>
        <div className="fp-shelf__scrim" aria-hidden="true" />
        <div key={current.kind} className="fp-shelf__text" aria-live="polite">
          <span className="fp-shelf__eyebrow">{current.kind}</span>
          <h2 className="fp-shelf__title">{current.title}</h2>
          <p className="fp-shelf__copy">{current.copy}</p>
          <Link className="btn btn--brass fp-shelf__cta" to="/vibe-grid">
            Jelajahi koleksi
          </Link>
        </div>
      </div>

      <div className="fp-shelf__books" role="group" aria-label="Format cerita" data-reveal="right" data-stagger="70">
        {formats.map((format, index) => (
          <button
            key={format.kind}
            type="button"
            className="fp-shelf__book"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
          >
            <span>{format.kind}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
