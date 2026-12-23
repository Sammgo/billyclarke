// Writings are stored in the site's database and edited from /admin.
// (The Markdown files in ./writings were the starting content: they are copied
// into the database the first time the site runs and are not read after that.)

export type Post = {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: string;
};

export type Writing = Post & { minutes: number };

export const withMinutes = (p: Post): Writing => ({
  ...p,
  minutes: Math.max(1, Math.round(p.body.split(/\s+/).filter(Boolean).length / 230)),
});

export const formatDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
