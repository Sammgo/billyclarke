// Writings are Markdown files in ./writings. Each needs a front-matter block:
// ---
// title: ...
// date: YYYY-MM-DD
// category: Essay | Notes | Review | ...
// excerpt: One or two sentences for the index page.
// ---
// The file name becomes the URL, e.g. my-essay.md -> /writings/my-essay

export type Writing = {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: string;
  minutes: number;
};

const files = import.meta.glob('./writings/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function parse(path: string, raw: string): Writing {
  const slug = path.split('/').pop()!.replace(/\.md$/, '');
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  let body = raw;
  if (match) {
    body = match[2];
    for (const line of match[1].split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: meta.title ?? slug,
    date: meta.date ?? '1970-01-01',
    category: meta.category ?? 'Writing',
    excerpt: meta.excerpt ?? '',
    body: body.trim(),
    minutes: Math.max(1, Math.round(words / 230)),
  };
}

export const writings: Writing[] = Object.entries(files)
  .map(([p, raw]) => parse(p, raw))
  .sort((a, b) => b.date.localeCompare(a.date));

export const getWriting = (slug: string) => writings.find((w) => w.slug === slug);

export const formatDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
