import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue2'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 3000,
    open: true,
    hmr: {
      overlay: false
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8099',
        changeOrigin: true,
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('[代理转发]', req.method, req.url, '→', proxyReq.protocol + '//' + proxyReq.host + proxyReq.path)
          })
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('[代理响应]', req.url, '→', proxyRes.statusCode)
          })
          proxy.on('error', (err, req, _res) => {
            console.error('[代理错误]', req.url, err.message)
          })
        }
      },
      '/weChat': {
        target: 'http://localhost:8099',
        changeOrigin: true,
        configure: (proxy, _options) => {
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('[代理转发]', req.method, req.url, '→', proxyReq.protocol + '//' + proxyReq.host + proxyReq.path)
          })
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('[代理响应]', req.url, '→', proxyRes.statusCode)
          })
          proxy.on('error', (err, req, _res) => {
            console.error('[代理错误]', req.url, err.message)
          })
        }
      }
    }
  }
})
