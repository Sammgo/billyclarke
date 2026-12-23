import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { apiDevPlugin } from './server/devPlugin';

export default defineConfig(({ mode }) => {
  // Make .env / .env.local values (e.g. Upstash keys) visible to the local API.
  for (const [k, v] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[k] ??= v;
  return { plugins: [react(), apiDevPlugin()] };
});
