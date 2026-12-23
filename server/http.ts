export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(data: unknown, status = 200, headers: [string, string][] = []): Response {
  const h = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  for (const [k, v] of headers) h.append(k, v);
  return new Response(JSON.stringify(data), { status, headers: h });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  if (!req.headers.get('content-type')?.includes('application/json')) {
    throw new HttpError(415, 'Expected JSON.');
  }
  try {
    const body = await req.json();
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    /* fall through */
  }
  throw new HttpError(400, 'Invalid JSON body.');
}

export const str = (v: unknown) => (typeof v === 'string' ? v : '');
