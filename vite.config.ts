import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      proxy: {
        // Same-origin in dev, so the backend session cookie works without CORS.
        '/api': {
          target: env.API_PROXY_TARGET || 'https://localhost:7080',
          // Node does not trust the .NET development certificate. Only this dev proxy is affected.
          secure: false,
        },
      },
    },
    test: {
      dir: 'src',
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
      unstubGlobals: true,
    },
  }
})
