import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';
import { withMinutes, type Post, type Writing } from '../content/writings';

type State = {
  writings: Writing[];
  status: 'loading' | 'ready' | 'error';
  refresh: () => Promise<void>;
};

const PostsContext = createContext<State | null>(null);

export function PostsProvider({ children }: { children: ReactNode }) {
  const [writings, setWritings] = useState<Writing[]>([]);
  const [status, setStatus] = useState<State['status']>('loading');

  const refresh = useCallback(async () => {
    try {
      const posts = await api<Post[]>('posts');
      setWritings(posts.map(withMinutes));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return <PostsContext.Provider value={{ writings, status, refresh }}>{children}</PostsContext.Provider>;
}

export function usePosts() {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error('usePosts must be used inside <PostsProvider>');
  return ctx;
}

/** Shown in place of a post list while loading or if loading fails. */
export function PostsStatus({ status }: { status: State['status'] }) {
  if (status === 'ready') return null;
  return (
    <p className="status-note">
      {status === 'loading' ? 'Loading…' : 'The writings could not be loaded just now. Please try again shortly.'}
    </p>
  );
}
