import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: true, // lets a phone on the same Wi-Fi open the site
      port: 5173,
      strictPort: true,
      proxy: {
        // The backend has no CORS config, so the browser calls this dev server
        // and the dev server forwards /api to the API Gateway.
        '/api': {
          target: env.GATEWAY_URL || 'http://localhost:8030',
          changeOrigin: true,
          configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
        },
      },
    },
  }
})
