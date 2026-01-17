
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Use (process as any).cwd() to resolve "Property 'cwd' does not exist on type 'Process'" error in certain environments
  const env = loadEnv(mode, (process as any).cwd(), '');
  
  return {
    plugins: [react()],
    define: {
      // Polyfill process.env to ensure the API key is accessible in the browser environment
      'process.env': {
        API_KEY: env.VITE_API_KEY || env.API_KEY || ''
      }
    },
    server: {
      host: true,
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://178.128.106.33:3000',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path 
        }
      }
    },
    build: {
      outDir: 'dist',
      sourcemap: false
    }
  };
});
