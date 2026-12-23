import { Link, useParams } from 'react-router-dom';
import { formatDate } from '../content/writings';
import { usePosts, PostsStatus } from '../lib/posts';
import { Markdown } from '../components/Markdown';
import { NotFound } from './NotFound';

export function Article() {
  const { slug = '' } = useParams();
  const { writings, status } = usePosts();
  if (status !== 'ready') return <div className="article"><PostsStatus status={status} /></div>;
  const w = writings.find((x) => x.slug === slug);
  if (!w) return <NotFound />;
  const idx = writings.indexOf(w);
  const newer = writings[idx - 1];
  const older = writings[idx + 1];

  return (
    <article className="article">
      <header className="article__head">
        <p className="eyebrow">
          {w.category} · {formatDate(w.date)} · {w.minutes} min read
        </p>
        <h1 className="article__title">{w.title}</h1>
        {w.excerpt && <p className="article__standfirst">{w.excerpt}</p>}
        <div className="ornament">❦</div>
      </header>

      <div className="prose">
        <Markdown source={w.body} />
      </div>

      <nav className="article__nav">
        {older ? (
          <Link to={`/writings/${older.slug}`}>
            <span className="eyebrow">Previous</span>
            {older.title}
          </Link>
        ) : <span />}
        {newer ? (
          <Link to={`/writings/${newer.slug}`} className="align-right">
            <span className="eyebrow">Next</span>
            {newer.title}
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
