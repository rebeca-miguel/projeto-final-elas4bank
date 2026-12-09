/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Em desenvolvimento (npm run dev), o Vite roda em http://localhost:5173 e repassa as chamadas
// da API para o Spring Boot em http://localhost:8080 (proxy): assim não é preciso liberar CORS no back-end.
const API = 'http://localhost:8080';
const rotasDaApi = ['/clientes', '/contas', '/transacoes', '/chat', '/assistente', '/cartoes'];

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: Object.fromEntries(rotasDaApi.map((rota) => [rota, { target: API, changeOrigin: true }])),
  },
  // Em produção (npm run build), o front é gerado direto na pasta de arquivos estáticos do Spring.
  // Assim o próprio Spring Boot serve o site em http://localhost:8080.
  build: {
    outDir: '../src/main/resources/static',
    emptyOutDir: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
  },
});
