import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
      // Note: We avoid proxying root-level '/login' or '/register' 
      // because they conflict with React Router's client-side routes.
      // Use the '/api' prefix for all backend communication.
    }
  }
})
