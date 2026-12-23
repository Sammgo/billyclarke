import { useCallback, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Intro } from './components/Intro';
import { Home } from './pages/Home';
import { Writings } from './pages/Writings';
import { Article } from './pages/Article';
import { Photography } from './pages/Photography';
import { About } from './pages/About';
import { NotFound } from './pages/NotFound';
import { AdminArea } from './pages/admin/AdminArea';
import { Login } from './pages/admin/Login';
import { Dashboard } from './pages/admin/Dashboard';
import { Editor } from './pages/admin/Editor';
import { ChangePassword } from './pages/admin/ChangePassword';

const KEY = 'bc-intro-seen';

function hasSeenIntro() {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const { pathname } = useLocation();
  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro() && !pathname.startsWith('/admin'));
  const done = useCallback(() => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage unavailable — intro will simply play again next time */
    }
    setShowIntro(false);
  }, []);

  return (
    <>
      {showIntro && <Intro onDone={done} />}
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="writings" element={<Writings />} />
          <Route path="writings/:slug" element={<Article />} />
          <Route path="photography" element={<Photography />} />
          <Route path="about" element={<About />} />
          <Route path="admin" element={<AdminArea />}>
            <Route index element={<Dashboard />} />
            <Route path="login" element={<Login />} />
            <Route path="new" element={<Editor />} />
            <Route path="edit/:slug" element={<Editor />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
