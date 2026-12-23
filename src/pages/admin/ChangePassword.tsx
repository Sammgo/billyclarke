import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';

const MIN = 10;

export function ChangePassword() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (next.length < MIN) return setError(`The new password must be at least ${MIN} characters.`);
    if (next !== confirm) return setError('The new passwords do not match.');
    if (next === current) return setError('The new password must be different from the current one.');
    setBusy(true);
    try {
      await api('auth/password', { method: 'POST', body: { currentPassword: current, newPassword: next } });
      setDone(true);
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-narrow">
      <header className="page-head">
        <p className="eyebrow"><Link to="/admin">Admin</Link> · Security</p>
        <h1 className="page-head__title">Change password</h1>
        <p className="page-head__lede">Changing it signs you out on every other device.</p>
      </header>
      {done ? (
        <div className="form">
          <p className="form__ok" role="status">Your password has been changed.</p>
          <div className="form__actions">
            <Link to="/admin" className="btn btn--primary">Back to admin</Link>
          </div>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <label className="field">
            <span className="field__label">Current password</span>
            <input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
          </label>
          <label className="field">
            <span className="field__label">New password <em>at least {MIN} characters</em></span>
            <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={MIN} />
          </label>
          <label className="field">
            <span className="field__label">Confirm new password</span>
            <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </label>
          {error && <p className="form__error" role="alert">{error}</p>}
          <div className="form__actions">
            <button className="btn btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
            <Link to="/admin" className="btn">Cancel</Link>
          </div>
        </form>
      )}
    </section>
  );
}
