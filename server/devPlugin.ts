// Serves /api/* from the same handler during `npm run dev` and `npm run preview`,
// so the site works locally without the Vercel CLI.

import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer, type Connect, type Plugin } from 'vite';

type Handler = (req: Request) => Promise<Response>;

function middleware(load: () => Promise<Handler>): Connect.NextHandleFunction {
  return async (req: IncomingMessage, res: ServerResponse, next) => {
    try {
      const handle = await load();
      const original = (req as Connect.IncomingMessage).originalUrl ?? req.url ?? '/';
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (Array.isArray(v)) v.forEach((x) => headers.append(k, x));
        else if (v !== undefined) headers.set(k, v);
      }
      if (!headers.has('x-forwarded-for')) headers.set('x-forwarded-for', req.socket.remoteAddress ?? '');
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const method = req.method ?? 'GET';
      const request = new Request(`http://${req.headers.host}${original}`, {
        method,
        headers,
        body: method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks),
      });
      const response = await handle(request);
      res.statusCode = response.status;
      response.headers.forEach((v, k) => {
        if (k !== 'set-cookie') res.setHeader(k, v);
      });
      const cookies = response.headers.getSetCookie();
      if (cookies.length) res.setHeader('set-cookie', cookies);
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (err) {
      next(err);
    }
  };
}

export function apiDevPlugin(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(
        '/api',
        middleware(async () => (await server.ssrLoadModule('/server/handler.ts')).handle as Handler),
      );
    },
    async configurePreviewServer(server) {
      const loader = await createServer({ server: { middlewareMode: true }, appType: 'custom', configFile: false });
      server.httpServer.once('close', () => loader.close());
      server.middlewares.use(
        '/api',
        middleware(async () => (await loader.ssrLoadModule('/server/handler.ts')).handle as Handler),
      );
    },
  };
}
