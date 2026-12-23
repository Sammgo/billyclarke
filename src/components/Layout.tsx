import { useEffect } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { site } from '../content/site';

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="shell">
      <header className="masthead">
        <Link to="/" className="masthead__name">
          Billy <em>Clarke</em>
        </Link>
        <nav className="masthead__nav" aria-label="Main">
          <NavLink to="/writings">Writings</NavLink>
          <NavLink to="/photography">Photography</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>

      <main key={pathname} className="page">
        <Outlet />
      </main>

      <footer className="colophon">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <span className="colophon__links">
          <a href={`mailto:${site.email}`}>Correspondence</a>
          {site.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
              {l.label}
            </a>
          ))}
        </span>
      </footer>
    </div>
  );
}
