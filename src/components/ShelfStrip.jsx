import { useState } from 'react';
import { Link } from 'react-router-dom';
import './ShelfStrip.css';

export default function ShelfStrip({ formats }) {
  const [active, setActive] = useState(0);
  const current = formats[active];

  return (
    <section className="fp-shelf container" aria-label="Pilih format cerita">
      <div className="fp-shelf__info">
        <img
          key={current.kind}
          className="fp-shelf__image"
          src={current.image}
          alt=""
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
        />
        <div className="fp-shelf__text" aria-live="polite">
          <h2 className="fp-shelf__title">{current.title}</h2>
          <p>{current.copy}</p>
          <Link className="btn btn--brass" to="/vibe-grid">
            Jelajahi koleksi
          </Link>
        </div>
      </div>

      <div className="fp-shelf__books" role="group" aria-label="Format cerita">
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
