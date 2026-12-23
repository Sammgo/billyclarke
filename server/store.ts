// Key–value storage for posts, the password hash and sessions.
//
// Production (Vercel): Upstash Redis. Add the Upstash integration from the
// Vercel dashboard (Storage → Upstash for Redis) and it sets the env vars below.
// Local development: a JSON file in .data/ (git-ignored), so no account is needed.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Redis } from '@upstash/redis';

export interface Store {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  /** Increments a counter; the TTL is applied when the counter is first created. */
  incr(key: string, ttlSeconds: number): Promise<number>;
}

class RedisStore implements Store {
  constructor(private redis: Redis) {}
  async get<T>(key: string) {
    return (await this.redis.get<T>(key)) ?? null;
  }
  async set(key: string, value: unknown, ttlSeconds?: number) {
    if (ttlSeconds) await this.redis.set(key, value, { ex: ttlSeconds });
    else await this.redis.set(key, value);
  }
  async del(key: string) {
    await this.redis.del(key);
  }
  async incr(key: string, ttlSeconds: number) {
    const n = await this.redis.incr(key);
    if (n === 1) await this.redis.expire(key, ttlSeconds);
    return n;
  }
}

type Entry = { value: unknown; exp?: number };

class FileStore implements Store {
  constructor(private file: string) {}
  private read(): Record<string, Entry> {
    if (!existsSync(this.file)) return {};
    const data = JSON.parse(readFileSync(this.file, 'utf8')) as Record<string, Entry>;
    const now = Date.now();
    for (const [k, e] of Object.entries(data)) if (e.exp && e.exp < now) delete data[k];
    return data;
  }
  private write(data: Record<string, Entry>) {
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, JSON.stringify(data, null, 2));
  }
  async get<T>(key: string) {
    return (this.read()[key]?.value as T | undefined) ?? null;
  }
  async set(key: string, value: unknown, ttlSeconds?: number) {
    const data = this.read();
    data[key] = { value, exp: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined };
    this.write(data);
  }
  async del(key: string) {
    const data = this.read();
    delete data[key];
    this.write(data);
  }
  async incr(key: string, ttlSeconds: number) {
    const data = this.read();
    const cur = data[key];
    const n = (typeof cur?.value === 'number' ? cur.value : 0) + 1;
    data[key] = { value: n, exp: cur?.exp ?? Date.now() + ttlSeconds * 1000 };
    this.write(data);
    return n;
  }
}

let store: Store | undefined;

export function getStore(): Store {
  if (store) return store;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (url && token) {
    store = new RedisStore(new Redis({ url, token }));
  } else if (process.env.VERCEL) {
    throw new Error(
      'No database configured. Add Upstash for Redis in the Vercel dashboard (Storage tab) so UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set.',
    );
  } else {
    store = new FileStore(join(process.cwd(), '.data', 'dev-store.json'));
  }
  return store;
}
