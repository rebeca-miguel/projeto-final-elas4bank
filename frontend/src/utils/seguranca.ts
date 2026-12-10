// Celular seguro e código (token) de confirmação.
// DEMONSTRAÇÃO: o back-end ainda não envia SMS nem e-mail. O código é gerado aqui no navegador e mostrado numa caixa de demonstração.
// Em produção: o servidor gera o código, envia por um provedor de SMS/e-mail e confere a resposta.
import { soDigitos } from './formatacao';

const CHAVE = 'elas4bank.celulares';

const lerTodos = (): Record<string, string> => {
  try {
    const x = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
    return x && typeof x === 'object' ? x : {};
  } catch {
    return {};
  }
};

export const lerCelular = (clienteId: number | string): string | null => lerTodos()[String(clienteId)] ?? null;

export function guardarCelular(clienteId: number | string, celular: string | null) {
  const todos = lerTodos();
  if (celular) todos[String(clienteId)] = soDigitos(celular);
  else delete todos[String(clienteId)];
  try {
    localStorage.setItem(CHAVE, JSON.stringify(todos));
  } catch {
    /* sem armazenamento: não será lembrado */
  }
}

/** Cliente da sessão (lida direto do navegador, para funcionar em qualquer tela). */
export function clienteIdDaSessao(): number | null {
  try {
    const s = JSON.parse(sessionStorage.getItem('elas4bank.sessao') ?? 'null');
    return typeof s?.clienteId === 'number' ? s.clienteId : null;
  } catch {
    return null;
  }
}

/** Celular brasileiro: DDD (2 dígitos) + 8 ou 9 dígitos. */
export const celularValido = (texto: string): boolean => /^[1-9]{2}9?\d{8}$/.test(soDigitos(texto));

export const mascaraCelularDigitacao = (texto: string): string => {
  const d = soDigitos(texto).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

/** (11) *****-4321 */
export const mascararCelular = (celular: string): string => {
  const d = soDigitos(celular);
  return `(${d.slice(0, 2)}) *****-${d.slice(-4)}`;
};

/** m***@email.com */
export const mascararEmail = (email: string): string => {
  const [nome = '', dominio = ''] = email.split('@');
  return `${nome.charAt(0)}***@${dominio}`;
};

export function gerarCodigo(): string {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return String((n[0] ?? 0) % 1_000_000).padStart(6, '0');
}

export const VALIDADE_MS = 5 * 60 * 1000;
export const MAX_TENTATIVAS = 3;
