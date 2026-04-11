import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Vite 8 (rolldown) requires manualChunks as a function
        manualChunks(id) {
          // Heavy PDF libs — user downloads these only when exporting
          if (id.includes('jspdf') || id.includes('html2canvas')) {
            return 'pdf';
          }
          // Animation / UI libs
          if (id.includes('framer-motion')) {
            return 'animation';
          }
          // Core React vendor — cached separately by the browser
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          // React Router
          if (id.includes('react-router')) {
            return 'vendor-router';
          }
          // Redux
          if (id.includes('@reduxjs') || id.includes('react-redux') || id.includes('node_modules/redux/')) {
            return 'vendor-redux';
          }
          // Lucide icons
          if (id.includes('lucide-react')) {
            return 'icons';
          }
        },
      },
    },
    // Warn if any JS chunk exceeds 500 KB gzipped
    chunkSizeWarningLimit: 500,
  },
})
