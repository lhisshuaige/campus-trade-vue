import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 前端开发服务器端口 5173，通过 /api 代理到后端 8080
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      // 私信 WebSocket：后端端点就叫 /ws/chat，没有 /api 前缀，所以单独代理且不 rewrite。
      // ws:true 让 vite 转发 HTTP Upgrade 握手（token 在 query 上，原样透传）
      '/ws': {
        target: 'http://localhost:8080',
        ws: true
      }
    }
  }
})
