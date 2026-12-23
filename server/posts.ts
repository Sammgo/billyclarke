import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getStore } from './store.js';
import { HttpError, str } from './http.js';

export type Post = {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: string;
};

const KEY = 'posts';
type PostMap = Record<string, Post>;

/** First run only: copy the Markdown files in src/content/writings into the database. */
function seedFromFiles(): PostMap {
  const dir = join(process.cwd(), 'src', 'content', 'writings');
  const out: PostMap = {};
  if (!existsSync(dir)) return out;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const raw = readFileSync(join(dir, file), 'utf8');
    const slug = file.replace(/\.md$/, '');
    const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
    const meta: Record<string, string> = {};
    if (m) {
      for (const line of m[1].split('\n')) {
        const i = line.indexOf(':');
        if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
      }
    }
    out[slug] = {
      slug,
      title: meta.title ?? slug,
      date: meta.date ?? '1970-01-01',
      category: meta.category ?? 'Writing',
      excerpt: meta.excerpt ?? '',
      body: (m ? m[2] : raw).trim(),
    };
  }
  return out;
}

async function load(): Promise<PostMap> {
  const store = getStore();
  let posts = await store.get<PostMap>(KEY);
  if (!posts) {
    posts = seedFromFiles();
    await store.set(KEY, posts);
  }
  return posts;
}

export async function listPosts(): Promise<Post[]> {
  return Object.values(await load()).sort((a, b) => b.date.localeCompare(a.date));
}

function validate(input: Record<string, unknown>): Post {
  const post: Post = {
    slug: str(input.slug).trim(),
    title: str(input.title).trim(),
    date: str(input.date).trim(),
    category: str(input.category).trim(),
    excerpt: str(input.excerpt).trim(),
    body: str(input.body).replace(/\r\n/g, '\n').trim(),
  };
  if (!post.title || post.title.length > 200) throw new HttpError(400, 'A title is required (up to 200 characters).');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) || post.slug.length > 100) {
    throw new HttpError(400, 'The URL slug may only contain lowercase letters, numbers and single hyphens.');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date) || Number.isNaN(Date.parse(post.date))) {
    throw new HttpError(400, 'The date must be a valid date (YYYY-MM-DD).');
  }
  if (!post.category || post.category.length > 50) throw new HttpError(400, 'A category is required (up to 50 characters).');
  if (post.excerpt.length > 600) throw new HttpError(400, 'The excerpt is too long (600 characters max).');
  if (post.body.length > 200_000) throw new HttpError(400, 'The post body is too long.');
  return post;
}

export async function createPost(input: Record<string, unknown>): Promise<Post> {
  const post = validate(input);
  const posts = await load();
  if (posts[post.slug]) throw new HttpError(409, 'A post with that URL already exists.');
  posts[post.slug] = post;
  await getStore().set(KEY, posts);
  return post;
}

export async function updatePost(slug: string, input: Record<string, unknown>): Promise<Post> {
  const post = validate(input);
  const posts = await load();
  if (!posts[slug]) throw new HttpError(404, 'Post not found.');
  if (post.slug !== slug && posts[post.slug]) throw new HttpError(409, 'A post with that URL already exists.');
  delete posts[slug];
  posts[post.slug] = post;
  await getStore().set(KEY, posts);
  return post;
}

export async function deletePost(slug: string): Promise<void> {
  const posts = await load();
  if (!posts[slug]) throw new HttpError(404, 'Post not found.');
  delete posts[slug];
  await getStore().set(KEY, posts);
}
