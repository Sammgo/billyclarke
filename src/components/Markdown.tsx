import { Fragment, type ReactNode } from 'react';

// A deliberately small Markdown renderer: headings, paragraphs, block quotes,
// lists, *emphasis*, **strong**, `code` and [links](https://...).

function inline(text: string, keyBase = ''): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = `${keyBase}-${i++}`;
    if (t.startsWith('**')) out.push(<strong key={k}>{inline(t.slice(2, -2), k)}</strong>);
    else if (t.startsWith('*')) out.push(<em key={k}>{inline(t.slice(1, -1), k)}</em>);
    else if (t.startsWith('`')) out.push(<code key={k}>{t.slice(1, -1)}</code>);
    else {
      const [, label, href] = t.match(/\[([^\]]+)\]\(([^)]+)\)/)!;
      out.push(
        <a key={k} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
          {label}
        </a>,
      );
    }
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((block, i) => {
        const k = String(i);
        const h = block.match(/^(#{1,3})\s+(.*)$/);
        if (h) {
          const level = h[1].length;
          const content = inline(h[2], k);
          return level <= 2 ? <h2 key={k}>{content}</h2> : <h3 key={k}>{content}</h3>;
        }
        if (block.startsWith('>')) {
          const text = block.split('\n').map((l) => l.replace(/^>\s?/, '')).join(' ');
          return <blockquote key={k}>{inline(text, k)}</blockquote>;
        }
        if (/^[-*]\s/.test(block)) {
          return (
            <ul key={k}>
              {block.split('\n').map((l, j) => (
                <li key={j}>{inline(l.replace(/^[-*]\s+/, ''), `${k}-${j}`)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={k}>
            {block.split('\n').map((l, j, arr) => (
              <Fragment key={j}>
                {inline(l, `${k}-${j}`)}
                {j < arr.length - 1 ? ' ' : null}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}
