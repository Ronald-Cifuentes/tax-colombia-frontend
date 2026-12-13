import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [react()],
    define: {
      'globalThis.__API_BASE_URL__': JSON.stringify(env.VITE_API_BASE_URL ?? ''),
      'globalThis.__DOCUMENTATION_URL__': JSON.stringify(env.VITE_DOCUMENTATION_URL ?? null),
    },
    build: {
      target: 'esnext',
    },
    server: {
      port: 5173,
      strictPort: true,
      host: true,
    },
    preview: {
      port: 4173,
      strictPort: true,
    },
  }
})
