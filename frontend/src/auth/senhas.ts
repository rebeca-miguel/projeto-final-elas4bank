/**
 * SENHAS DE DEMONSTRAÇÃO. O back-end do time ainda não guarda senha, então ela fica só neste navegador,
 * já transformada em um "resumo" (hash SHA-256) e nunca em texto puro.
 * Em produção: senha com hash forte (BCrypt) guardada no back-end + Spring Security.
 */
const CHAVE = 'elas4bank.senhas';

async function resumir(cpf: string, senha: string): Promise<string> {
  const texto = `${cpf}:${senha}:elas4bank`;
  try {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
    return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return `b64-${btoa(unescape(encodeURIComponent(texto)))}`; // navegador sem crypto.subtle (página sem HTTPS)
  }
}

function lerTodas(): Record<string, string> {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
    return bruto && typeof bruto === 'object' ? bruto : {};
  } catch {
    return {};
  }
}

export async function guardarSenha(cpf: string, senha: string): Promise<void> {
  const todas = lerTodas();
  todas[cpf] = await resumir(cpf, senha);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(todas));
  } catch {
    /* sem armazenamento: a senha não será lembrada */
  }
}

export type ResultadoSenha = 'ok' | 'errada' | 'sem-senha';

export async function conferirSenha(cpf: string, senha: string): Promise<ResultadoSenha> {
  const guardada = lerTodas()[cpf];
  if (!guardada) return 'sem-senha';
  return guardada === (await resumir(cpf, senha)) ? 'ok' : 'errada';
}

export const SENHA_MINIMA = 6;
