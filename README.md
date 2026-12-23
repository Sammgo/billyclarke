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
| **Writings** | Sign in at `/admin` to add, edit or delete posts and to change the password. |
| **A photograph** | Put the image in `public/photos/` and add an entry to `src/content/photos.ts`. |
| **About page** | `src/content/about.ts` (bio, education, interests, portrait). |
| **Email / social links** | `src/content/site.ts` |

Writings support simple Markdown: `##` headings, `>` quotes, `-` lists, `*italic*`, `**bold**` and `[links](https://…)`.

The opening name animation plays once per browser session (click or press a key to skip) and is skipped entirely for visitors with reduced motion enabled.

## Admin and sign-in

Go to `/admin` and sign in with username `billy`. The starting password is the one set up with the site. Change it under **Change password**. A change signs out every other device.

- The password is stored only as a salted **scrypt** hash. The starting hash is in `server/auth.ts`. Once the password is changed, the new hash is kept in the database.
- Sessions use a random 256-bit token in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie and last 7 days. The server stores only a SHA-256 hash of each token.
- After 8 failed sign-ins, that IP address is blocked for 15 minutes.
- The Markdown files in `src/content/writings/` were the starting content. They are copied into the database the first time the site runs and are not read after that.
- Optional environment variables: `ADMIN_USERNAME` changes the username. `ADMIN_PASSWORD_HASH` replaces the starting hash. If you lose the password, see the next section.

**Locally**, `npm run dev` runs the API as well. Data is stored in `.data/dev-store.json` (git-ignored). Delete that file to start fresh.

### Forgotten password

Generate a new hash:

```bash
node -e 'const c=require("crypto"),N=2**15,r=8,p=1,s=c.randomBytes(16),k=c.scryptSync(process.argv[1].normalize("NFKC"),s,32,{N,r,p,maxmem:256*N*r});console.log(["scrypt",N,r,p,s.toString("base64"),k.toString("base64")].join("$"))' 'new password here'
```

Then delete the `auth:password` key in the Upstash console. That key overrides the env var. Set the new hash as `ADMIN_PASSWORD_HASH` in Vercel and redeploy.

## Deploying (Vercel)

1. Import the repo into Vercel. Build command `npm run build`, output directory `dist`.
2. In the project's **Storage** tab, add **Upstash for Redis** (the free tier is plenty). It sets the `UPSTASH_REDIS_REST_URL`/`TOKEN` (or `KV_REST_API_*`) env vars the API needs.
3. Redeploy. The API in `api/index.ts` is served at `/api/*`. `vercel.json` handles routing.

The admin features need the serverless API, so static hosts such as Netlify are no longer enough.
# billyclarke
