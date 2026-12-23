import { Link } from 'react-router-dom';
import { formatDate } from '../content/writings';
import { usePosts, PostsStatus } from '../lib/posts';
import { photos } from '../content/photos';
import { PhotoFrame } from '../components/PhotoFrame';
import { Reveal } from '../components/Reveal';

export function Home() {
  const { writings, status } = usePosts();
  const recent = writings.slice(0, 3);
  const selected = photos.slice(0, 3);
  return (
    <>
      <section className="hero">
        <p className="eyebrow hero__eyebrow">MA Philosophy · University College London</p>
        <h1 className="hero__title">
          Essays, notes <br />
          <em>&amp; photographs</em>
        </h1>
        <p className="hero__lede">
          A small archive of writing on ethics, perception and art, kept alongside the pictures
          that came out of the same walks.
        </p>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="eyebrow">Recent writing</h2>
          <Link to="/writings" className="more">All writings →</Link>
        </div>
        <PostsStatus status={status} />
        <ol className="index">
          {recent.map((w, i) => (
            <Reveal as="li" key={w.slug} delay={i * 90}>
              <Link to={`/writings/${w.slug}`} className="index__row">
                <span className="index__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="index__main">
                  <span className="index__title">{w.title}</span>
                  <span className="index__excerpt">{w.excerpt}</span>
                </span>
                <span className="index__meta">
                  {w.category}
                  <br />
                  {formatDate(w.date)}
                </span>
              </Link>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="section__head">
          <h2 className="eyebrow">Selected photographs</h2>
          <Link to="/photography" className="more">The full set →</Link>
        </div>
        <div className="triptych">
          {selected.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <Link to="/photography" className="triptych__item">
                <PhotoFrame photo={p} />
                <span className="caption">
                  <em>{p.title}</em>
                  {p.place ? `, ${p.place}` : ''}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal as="section" className="section epigraph">
        <blockquote>
          “Whereof one cannot speak, thereof one must be silent.”
          <cite>Wittgenstein, Tractatus 7</cite>
        </blockquote>
      </Reveal>
    </>
  );
}
