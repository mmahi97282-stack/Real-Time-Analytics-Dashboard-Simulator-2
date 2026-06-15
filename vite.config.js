import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const springTarget = env.SPRING_TARGET || 'http://127.0.0.1:8002'

  return {
    plugins: [react({
      jsxRuntime: 'automatic'
    })],
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/authservice': {
          target: springTarget,
          changeOrigin: true
        },
        '/metrics': {
          target: springTarget,
          changeOrigin: true
        },
        '/health': {
          target: springTarget,
          changeOrigin: true
        }
      }
    }
  }
})
