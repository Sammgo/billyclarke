import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { usePosts, PostsStatus } from '../../lib/posts';
import { formatDate } from '../../content/writings';

export function Dashboard() {
  const { user, logout, recheck } = useAuth();
  const { writings, status, refresh } = usePosts();
  const [error, setError] = useState('');

  async function remove(slug: string, title: string) {
    if (!window.confirm(`Delete “${title}”? This cannot be undone.`)) return;
    setError('');
    try {
      await api(`posts/${encodeURIComponent(slug)}`, { method: 'DELETE' });
      await refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return recheck();
      setError((err as Error).message);
    }
  }

  return (
    <>
      <header className="page-head admin-head">
        <div>
          <p className="eyebrow">Admin · signed in as {user}</p>
          <h1 className="page-head__title">Writings</h1>
        </div>
        <div className="admin-head__actions">
          <Link to="/admin/new" className="btn btn--primary">New post</Link>
          <Link to="/admin/password" className="btn">Change password</Link>
          <button className="btn" onClick={() => void logout()}>Sign out</button>
        </div>
      </header>

      {error && <p className="form__error" role="alert">{error}</p>}
      <PostsStatus status={status} />
      {status === 'ready' && writings.length === 0 && <p className="status-note">No posts yet.</p>}

      <ul className="admin-list">
        {writings.map((w) => (
          <li key={w.slug} className="admin-list__row">
            <div className="admin-list__main">
              <Link to={`/admin/edit/${w.slug}`} className="admin-list__title">{w.title}</Link>
              <span className="admin-list__meta">{w.category} · {formatDate(w.date)} · /writings/{w.slug}</span>
            </div>
            <div className="admin-list__actions">
              <Link to={`/writings/${w.slug}`}>View</Link>
              <Link to={`/admin/edit/${w.slug}`}>Edit</Link>
              <button className="danger" onClick={() => void remove(w.slug, w.title)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
