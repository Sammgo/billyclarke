import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="page-head page-head--center">
      <p className="eyebrow">404</p>
      <h1 className="page-head__title"><em>Nothing here</em></h1>
      <p className="page-head__lede">The page you were looking for does not exist, or has not yet been written.</p>
      <Link to="/" className="more">Return home →</Link>
    </section>
  );
}
