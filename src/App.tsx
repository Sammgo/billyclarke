import { useCallback, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Intro } from './components/Intro';
import { Home } from './pages/Home';
import { Writings } from './pages/Writings';
import { Article } from './pages/Article';
import { Photography } from './pages/Photography';
import { About } from './pages/About';
import { NotFound } from './pages/NotFound';

const KEY = 'bc-intro-seen';

function hasSeenIntro() {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro());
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
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
