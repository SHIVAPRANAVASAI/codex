import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import wasm from 'vite-plugin-wasm'
import topLevelAwait from 'vite-plugin-top-level-await'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    wasm(),
    topLevelAwait()
  ],
  define: {
    global: 'globalThis'
  },
  server: {
    port: 3002,
    host: true,
    watch: {
      usePolling: true
    }
  },
  build: {
    target: 'esnext',
    sourcemap: true,
    rollupOptions: {
      external: ['node-fetch', 'ws', 'fs']
    }
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'esnext'
    },
    exclude: [
      '@emurgo/cardano-serialization-lib-browser',
      'lucid-cardano'
    ]
  }
})