import process from 'node:process'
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
    configure(proxy) {
      if (!env.VITE_API_TARGET) return
      const targetOrigin = new URL(target).origin
      proxy.on('proxyReq', (proxyReq, request) => {
        const host = request.headers.host || ''
        // In local development, forward same-origin browser requests as same-origin upstream.
        if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) && request.headers.origin === `http://${host}`) {
          proxyReq.setHeader('origin', targetOrigin)
        }
      })
    },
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
