// The whole API as one Web-standard handler: (Request) => Response.
// Used by api/index.ts on Vercel and by the Vite dev server locally.

import { HttpError, json, readJson, str } from './http.js';
import { changePassword, clearCookie, getUser, login, logout, requireUser } from './auth.js';
import { createPost, deletePost, listPosts, updatePost } from './posts.js';

function routePath(url: URL) {
  let p = url.pathname.replace(/^\/api\/?/, '');
  if (!p || p === 'index') p = url.searchParams.get('path') ?? '';
  return p.replace(/^\/+|\/+$/g, '');
}

/** Reject cross-site writes (the session cookie is also SameSite=Strict). */
function checkOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) {
    throw new HttpError(403, 'Cross-origin request refused.');
  }
}

export async function handle(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    const path = routePath(url);
    const method = req.method.toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') checkOrigin(req);

    // ── Posts ──
    if (path === 'posts') {
      if (method === 'GET') return json(await listPosts());
      if (method === 'POST') {
        await requireUser(req);
        return json(await createPost(await readJson(req)), 201);
      }
    }
    const m = path.match(/^posts\/([^/]+)$/);
    if (m) {
      const slug = decodeURIComponent(m[1]);
      if (method === 'PUT') {
        await requireUser(req);
        return json(await updatePost(slug, await readJson(req)));
      }
      if (method === 'DELETE') {
        await requireUser(req);
        await deletePost(slug);
        return json({ ok: true });
      }
    }

    // ── Auth ──
    if (path === 'auth/me' && method === 'GET') {
      return json({ user: await getUser(req) });
    }
    if (path === 'auth/login' && method === 'POST') {
      const body = await readJson(req);
      const cookie = await login(req, str(body.username), str(body.password));
      return json({ ok: true }, 200, [['set-cookie', cookie]]);
    }
    if (path === 'auth/logout' && method === 'POST') {
      await logout(req);
      return json({ ok: true }, 200, [['set-cookie', clearCookie(req)]]);
    }
    if (path === 'auth/password' && method === 'POST') {
      const body = await readJson(req);
      const cookie = await changePassword(req, str(body.currentPassword), str(body.newPassword));
      return json({ ok: true }, 200, [['set-cookie', cookie]]);
    }

    throw new HttpError(404, 'Not found.');
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: 'Something went wrong on the server.' }, 500);
  }
}
