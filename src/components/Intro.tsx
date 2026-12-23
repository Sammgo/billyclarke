import { useEffect, useState } from 'react';

const FIRST = 'Billy';
const LAST = 'Clarke';
const TOTAL_MS = 4200;

/**
 * Opening title sequence: the letters of the name streak in from the right,
 * settle with wide tracking, hold, then fly out to the left as the curtain lifts.
 * Plays once per browser session. Click or press any key to skip.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      onDone();
      return;
    }
    document.body.style.overflow = 'hidden';
    const finish = () => {
      setLeaving(true);
      window.setTimeout(onDone, 1050);
    };
    const t = window.setTimeout(finish, TOTAL_MS);
    const skip = () => {
      window.clearTimeout(t);
      finish();
    };
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', skip);
      document.body.style.overflow = '';
    };
  }, [onDone]);

  let n = 0;
  const word = (w: string) =>
    w.split('').map((ch) => {
      const i = n++;
      return (
        <span key={i} className="intro__letter" style={{ ['--i' as string]: i }}>
          {ch}
        </span>
      );
    });

  return (
    <div
      className={`intro${leaving ? ' intro--leaving' : ''}`}
      onClick={() => {
        if (!leaving) {
          setLeaving(true);
          window.setTimeout(onDone, 1050);
        }
      }}
      aria-hidden="true"
    >
      <div className="intro__stage">
        <h1 className="intro__name">
          <span className="intro__word">{word(FIRST)}</span>
          <span className="intro__word intro__word--italic">{word(LAST)}</span>
        </h1>
        <div className="intro__rule" />
        <p className="intro__sub">Philosophy&ensp;·&ensp;Writing&ensp;·&ensp;Photography</p>
      </div>
      <span className="intro__skip">Click to enter</span>
    </div>
  );
}
