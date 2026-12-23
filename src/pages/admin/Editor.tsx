import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { usePosts, PostsStatus } from '../../lib/posts';
import { Markdown } from '../../components/Markdown';
import type { Post } from '../../content/writings';

const today = () => new Date().toISOString().slice(0, 10);

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);

const blank: Post = { slug: '', title: '', date: today(), category: 'Essay', excerpt: '', body: '' };

export function Editor() {
  const { slug } = useParams();
  const editing = slug !== undefined;
  const navigate = useNavigate();
  const { recheck } = useAuth();
  const { writings, status, refresh } = usePosts();

  const [post, setPost] = useState<Post>(blank);
  const [slugTouched, setSlugTouched] = useState(editing);
  const [loaded, setLoaded] = useState(!editing);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing || loaded || status !== 'ready') return;
    const found = writings.find((w) => w.slug === slug);
    if (found) {
      const { slug: s, title, date, category, excerpt, body } = found;
      setPost({ slug: s, title, date, category, excerpt, body });
    }
    setLoaded(true);
  }, [editing, loaded, status, writings, slug]);

  const categories = Array.from(new Set(writings.map((w) => w.category)));
  const set = (k: keyof Post) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setPost((p) => ({ ...p, [k]: value, ...(k === 'title' && !slugTouched ? { slug: slugify(value) } : {}) }));
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const saved = editing
        ? await api<Post>(`posts/${encodeURIComponent(slug!)}`, { method: 'PUT', body: post })
        : await api<Post>('posts', { method: 'POST', body: post });
      await refresh();
      navigate(`/writings/${saved.slug}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Your session has expired. Copy your text somewhere safe, then sign in again.');
      } else setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) return;
    try {
      await api(`posts/${encodeURIComponent(slug!)}`, { method: 'DELETE' });
      await refresh();
      navigate('/admin');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return recheck();
      setError((err as Error).message);
    }
  }

  if (editing && !loaded) return <PostsStatus status={status === 'ready' ? 'loading' : status} />;
  if (editing && loaded && !writings.some((w) => w.slug === slug)) {
    return (
      <p className="status-note">
        That post no longer exists. <Link to="/admin" className="link">Back to admin</Link>
      </p>
    );
  }

  return (
    <>
      <header className="page-head admin-head">
        <div>
          <p className="eyebrow"><Link to="/admin">Admin</Link> · {editing ? 'Edit post' : 'New post'}</p>
          <h1 className="page-head__title">{post.title || (editing ? 'Untitled' : 'New post')}</h1>
        </div>
      </header>

      <form className="form" onSubmit={save}>
        <label className="field">
          <span className="field__label">Title</span>
          <input value={post.title} onChange={set('title')} required maxLength={200} />
        </label>

        <div className="form__row">
          <label className="field">
            <span className="field__label">URL</span>
            <span className="field__prefix">
              <span>/writings/</span>
              <input
                value={post.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setPost((p) => ({ ...p, slug: e.target.value }));
                }}
                onBlur={() => setPost((p) => ({ ...p, slug: slugify(p.slug) }))}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                title="Lowercase letters, numbers and hyphens"
              />
            </span>
          </label>
          <label className="field">
            <span className="field__label">Date</span>
            <input type="date" value={post.date} onChange={set('date')} required />
          </label>
          <label className="field">
            <span className="field__label">Category</span>
            <input value={post.category} onChange={set('category')} list="categories" required maxLength={50} />
            <datalist id="categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </label>
        </div>

        <label className="field">
          <span className="field__label">Excerpt <em>shown on the index and under the title</em></span>
          <textarea rows={2} value={post.excerpt} onChange={set('excerpt')} maxLength={600} />
        </label>

        <div className="field">
          <span className="field__label field__label--tabs">
            <span>Body</span>
            <span className="tabs">
              <button type="button" className={!preview ? 'is-active' : ''} onClick={() => setPreview(false)}>Write</button>
              <button type="button" className={preview ? 'is-active' : ''} onClick={() => setPreview(true)}>Preview</button>
            </span>
          </span>
          {preview ? (
            <div className="prose editor-preview">
              <Markdown source={post.body || '*Nothing to preview yet.*'} />
            </div>
          ) : (
            <textarea className="editor-body" rows={22} value={post.body} onChange={set('body')} aria-label="Body" />
          )}
          <span className="field__hint">
            Markdown: <code>## Heading</code>, <code>&gt; quote</code>, <code>- list</code>, <code>*italic*</code>,{' '}
            <code>**bold**</code>, <code>[link](https://…)</code>. Leave a blank line between paragraphs.
          </span>
        </div>

        {error && <p className="form__error" role="alert">{error}</p>}
        <div className="form__actions">
          <button className="btn btn--primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish'}</button>
          <Link to="/admin" className="btn">Cancel</Link>
          {editing && <button type="button" className="btn btn--danger push-right" onClick={() => void remove()}>Delete post</button>}
        </div>
      </form>
    </>
  );
}
