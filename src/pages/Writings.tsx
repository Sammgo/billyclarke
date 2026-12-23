import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../content/writings';
import { usePosts, PostsStatus } from '../lib/posts';
import { Reveal } from '../components/Reveal';

export function Writings() {
  const { writings, status } = usePosts();
  const categories = useMemo(() => ['All', ...Array.from(new Set(writings.map((w) => w.category)))], [writings]);
  const [cat, setCat] = useState('All');
  const list = cat === 'All' ? writings : writings.filter((w) => w.category === cat);

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Archive</p>
        <h1 className="page-head__title">Writings</h1>
        <p className="page-head__lede">Essays, notes and the occasional review.</p>
        {categories.length > 2 && (
          <div className="filters" role="tablist">
            {categories.map((c) => (
              <button key={c} role="tab" aria-selected={c === cat} className={c === cat ? 'is-active' : ''} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
      </header>

      <PostsStatus status={status} />
      <ol className="index index--full">
        {list.map((w, i) => (
          <Reveal as="li" key={w.slug} delay={Math.min(i, 6) * 70}>
            <Link to={`/writings/${w.slug}`} className="index__row">
              <span className="index__num">{formatDate(w.date).split(' ').slice(1).join(' ')}</span>
              <span className="index__main">
                <span className="index__title">{w.title}</span>
                <span className="index__excerpt">{w.excerpt}</span>
              </span>
              <span className="index__meta">
                {w.category}
                <br />
                {w.minutes} min read
              </span>
            </Link>
          </Reveal>
        ))}
      </ol>
    </>
  );
}
