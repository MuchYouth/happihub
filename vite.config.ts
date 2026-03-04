import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      // --- 프록시 설정 추가 ---
      proxy: {
        '/api': {
          target: 'http://localhost:8000', // FastAPI 백엔드 주소
          changeOrigin: true,             // 호스트 헤더 변경 허용
          rewrite: (path) => path,        // 경로를 그대로 전달 (명세서가 /api로 시작하므로)
        },
      },
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});