
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_API_TARGET || 'http://localhost:9090'

  const proxyOptions = {
    target,
    changeOrigin: true,
    secure: true,
    cookieDomainRewrite: '',
    headers: { 'ngrok-skip-browser-warning': 'true' },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': proxyOptions,
        '/auth': proxyOptions,
      },
    },
  }
})
