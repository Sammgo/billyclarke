import { useState, type FormEvent } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

export function Login() {
  const { recheck } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('auth/login', { method: 'POST', body: { username, password } });
      await recheck();
    } catch (err) {
      setError((err as Error).message);
      setPassword('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-narrow">
      <header className="page-head">
        <p className="eyebrow">Admin</p>
        <h1 className="page-head__title">Sign in</h1>
      </header>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field__label">Username</span>
          <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
        </label>
        <label className="field">
          <span className="field__label">Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="form__error" role="alert">{error}</p>}
        <div className="form__actions">
          <button className="btn btn--primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </div>
      </form>
    </section>
  );
}
