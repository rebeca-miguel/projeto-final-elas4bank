import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

const criarStorageMock = () => {
  let dados: Record<string, string> = {};
  return {
    getItem: (chave: string) => dados[chave] ?? null,
    setItem: (chave: string, valor: string) => { dados[chave] = String(valor); },
    removeItem: (chave: string) => { delete dados[chave]; },
    clear: () => { dados = {}; },
  };
};

if (typeof globalThis.localStorage === 'undefined' || typeof globalThis.localStorage.clear !== 'function') {
  Object.defineProperty(globalThis, 'localStorage', { value: criarStorageMock(), writable: true });
}
if (typeof globalThis.sessionStorage === 'undefined' || typeof globalThis.sessionStorage.clear !== 'function') {
  Object.defineProperty(globalThis, 'sessionStorage', { value: criarStorageMock(), writable: true });
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});