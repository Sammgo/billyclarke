# Billy Clarke

Personal site for writing and photography — React + TypeScript + Vite.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

## Adding content

| What | Where |
| --- | --- |
| **A new piece of writing** | Add a `.md` file to `src/content/writings/` with a front-matter block (`title`, `date`, `category`, `excerpt`). The filename becomes the URL. |
| **A photograph** | Put the image in `public/photos/` and add an entry to `src/content/photos.ts`. |
| **About page** | `src/content/about.ts` (bio, education, interests, portrait). |
| **Email / social links** | `src/content/site.ts` |

Writings support simple Markdown: `##` headings, `>` quotes, `-` lists, `*italic*`, `**bold**` and `[links](https://…)`.

The opening name animation plays once per browser session (click or press a key to skip) and is skipped entirely for visitors with reduced motion enabled.

## Deploying

The site is static. On Netlify or Vercel, use build command `npm run build` and output directory `dist`. Rewrites to `/index.html` are already configured (`public/_redirects` for Netlify, `vercel.json` for Vercel) so direct links like `/writings/…` work.
