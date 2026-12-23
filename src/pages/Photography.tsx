import { useCallback, useEffect, useState } from 'react';
import { photos } from '../content/photos';
import { PhotoFrame } from '../components/PhotoFrame';
import { Reveal } from '../components/Reveal';

export function Photography() {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + photos.length) % photos.length)), []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close, step]);

  const current = open !== null ? photos[open] : null;

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Portfolio</p>
        <h1 className="page-head__title">Photography</h1>
        <p className="page-head__lede">Mostly London, mostly in poor light.</p>
      </header>

      <div className="gallery">
        {photos.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 100} className="gallery__item">
            <button className="gallery__btn" onClick={() => setOpen(i)} aria-label={`View ${p.title}`}>
              <PhotoFrame photo={p} />
            </button>
            <p className="caption">
              <em>{p.title}</em>
              {[p.place, p.year].filter(Boolean).length ? ` — ${[p.place, p.year].filter(Boolean).join(', ')}` : ''}
            </p>
          </Reveal>
        ))}
      </div>

      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.title} onClick={close}>
          <div className="lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox__img" style={{ width: `min(88vw, calc(76vh * ${current.ratio}))` }}>
              <PhotoFrame photo={current} />
            </div>
            <p className="caption caption--light">
              <em>{current.title}</em>
              {current.place ? ` — ${current.place}` : ''}
              {current.year ? `, ${current.year}` : ''}
              <span className="lightbox__count">{open! + 1} / {photos.length}</span>
            </p>
          </div>
          <button className="lightbox__ctrl lightbox__prev" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous">←</button>
          <button className="lightbox__ctrl lightbox__next" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next">→</button>
          <button className="lightbox__close" onClick={close} aria-label="Close">Close</button>
        </div>
      )}
    </>
  );
}
