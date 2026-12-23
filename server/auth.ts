import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { getStore } from './store.js';
import { hashPassword, verifyPassword } from './password.js';
import { HttpError } from './http.js';

export const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? 'billy';

// scrypt hash of the starting password. Only the hash lives in the code.
// Once the password is changed from the admin page, the new hash is kept in
// the database and this value is no longer used. It can also be overridden
// with the ADMIN_PASSWORD_HASH environment variable.
const INITIAL_PASSWORD_HASH =
  process.env.ADMIN_PASSWORD_HASH ??
  'scrypt$32768$8$1$SoEIpEjnO8py/6n2GBMyyw==$VPp5BFpcJEP2vG3TnTsvNhQMwRrN+Wb3xDUbGh5bxLg=';

const COOKIE = 'bc_session';
const SESSION_TTL = 60 * 60 * 24 * 7; // 7 days
const LOGIN_WINDOW = 60 * 15; // 15 minutes
const MAX_FAILED_LOGINS = 8;
export const MIN_PASSWORD_LENGTH = 10;

const KEY_PASSWORD = 'auth:password';
const KEY_GENERATION = 'auth:generation'; // bumped on password change to sign out every session

type Session = { user: string; generation: number; created: number };

const sha256 = (s: string) => createHash('sha256').update(s).digest();
const sessionKey = (token: string) => `session:${sha256(token).toString('hex')}`;

function sameString(a: string, b: string) {
  return timingSafeEqual(sha256(a), sha256(b));
}

async function currentHash() {
  return (await getStore().get<string>(KEY_PASSWORD)) ?? INITIAL_PASSWORD_HASH;
}

async function currentGeneration() {
  return (await getStore().get<number>(KEY_GENERATION)) ?? 0;
}

function clientIp(req: Request) {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

function cookieAttrs(req: Request, maxAge: number) {
  const url = new URL(req.url);
  const local = url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname);
  return `Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${local ? '' : '; Secure'}`;
}

function readToken(req: Request): string | null {
  const header = req.headers.get('cookie') ?? '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === COOKIE) return v.join('=') || null;
  }
  return null;
}

async function createSession(req: Request, user: string): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  const session: Session = { user, generation: await currentGeneration(), created: Date.now() };
  await getStore().set(sessionKey(token), session, SESSION_TTL);
  return `${COOKIE}=${token}; ${cookieAttrs(req, SESSION_TTL)}`;
}

export function clearCookie(req: Request) {
  return `${COOKIE}=; ${cookieAttrs(req, 0)}`;
}

/** Returns the signed-in user, or null. */
export async function getUser(req: Request): Promise<string | null> {
  const token = readToken(req);
  if (!token) return null;
  const session = await getStore().get<Session>(sessionKey(token));
  if (!session || session.generation !== (await currentGeneration())) return null;
  return session.user;
}

export async function requireUser(req: Request): Promise<string> {
  const user = await getUser(req);
  if (!user) throw new HttpError(401, 'Please sign in.');
  return user;
}

/** Verifies credentials and returns a Set-Cookie header for a new session. */
export async function login(req: Request, username: string, password: string): Promise<string> {
  const store = getStore();
  const limitKey = `ratelimit:login:${clientIp(req)}`;
  if (((await store.get<number>(limitKey)) ?? 0) >= MAX_FAILED_LOGINS) {
    throw new HttpError(429, 'Too many failed attempts. Try again in 15 minutes.');
  }
  // Always run the password check, so a wrong username takes as long as a wrong password.
  const passwordOk = await verifyPassword(password, await currentHash());
  const userOk = sameString(username.trim().toLowerCase(), ADMIN_USERNAME.toLowerCase());
  if (!passwordOk || !userOk) {
    await store.incr(limitKey, LOGIN_WINDOW);
    throw new HttpError(401, 'Incorrect username or password.');
  }
  await store.del(limitKey);
  return createSession(req, ADMIN_USERNAME);
}

export async function logout(req: Request) {
  const token = readToken(req);
  if (token) await getStore().del(sessionKey(token));
}

/**
 * Changes the password, signs out every existing session, and returns a
 * Set-Cookie header for a fresh session on this device.
 */
export async function changePassword(req: Request, current: string, next: string): Promise<string> {
  const user = await requireUser(req);
  if (!(await verifyPassword(current, await currentHash()))) {
    throw new HttpError(403, 'Your current password is incorrect.');
  }
  if (next.length < MIN_PASSWORD_LENGTH) {
    throw new HttpError(400, `The new password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  if (next.length > 256) throw new HttpError(400, 'The new password is too long.');
  const store = getStore();
  await store.set(KEY_PASSWORD, await hashPassword(next));
  await store.set(KEY_GENERATION, (await currentGeneration()) + 1);
  return createSession(req, user);
}
