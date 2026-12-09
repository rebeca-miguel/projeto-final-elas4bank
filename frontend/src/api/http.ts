import type { ErroResposta } from './types';

const PREFIXO_ANTIFRAUDE = 'Transação bloqueada pelo antifraude:';
const TEMPO_LIMITE_MS = 15_000;

/** Erro padronizado da API: carrega o ErroRespostaDTO do back-end. */
export class ApiError extends Error {
  readonly httpStatus: number;
  readonly titulo: string;
  readonly detalhes: string[];

  constructor(httpStatus: number, corpo: ErroResposta | null, padrao = 'Não foi possível concluir a operação.') {
    super(corpo?.mensagem || padrao);
    this.name = 'ApiError';
    this.httpStatus = httpStatus;
    this.titulo = corpo?.erro || 'Não foi possível concluir';
    this.detalhes = Array.isArray(corpo?.detalhes) ? corpo.detalhes : [];
  }

  /** true quando o bloqueio veio da regra antifraude. */
  get bloqueadoPeloAntifraude(): boolean {
    return this.message.startsWith(PREFIXO_ANTIFRAUDE);
  }

  /** Motivo do bloqueio, sem o prefixo técnico. */
  get motivoAntifraude(): string {
    return this.message.replace(PREFIXO_ANTIFRAUDE, '').trim();
  }
}

/** Status 0 = a requisição nem chegou ao servidor (API fora do ar ou tempo esgotado). */
export const STATUS_SEM_CONEXAO = 0;

async function lerCorpo(resposta: Response): Promise<unknown> {
  const texto = await resposta.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

/**
 * Único ponto de acesso à API. Centraliza: cabeçalhos JSON, tempo limite,
 * leitura segura da resposta e conversão de erros para ApiError.
 */
export async function requisicao<T>(metodo: 'GET' | 'POST' | 'PATCH', caminho: string, corpo?: unknown): Promise<T> {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);
  let resposta: Response;
  try {
    resposta = await fetch(caminho, {
      method: metodo,
      headers: corpo === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: controle.signal,
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError(STATUS_SEM_CONEXAO, {
      erro: 'Sem conexão com a API',
      mensagem: 'Verifique se o Elas4bankApplication está rodando na porta 8080.',
    });
  } finally {
    clearTimeout(timer);
  }

  const dados = await lerCorpo(resposta);
  if (!resposta.ok) {
    const erro = dados && typeof dados === 'object' ? (dados as ErroResposta) : { mensagem: typeof dados === 'string' ? dados : undefined };
    throw new ApiError(resposta.status, erro);
  }
  return dados as T;
}

export const get = <T>(caminho: string) => requisicao<T>('GET', caminho);
export const patch = <T>(caminho: string) => requisicao<T>('PATCH', caminho);
export const post = <T>(caminho: string, corpo: unknown) => requisicao<T>('POST', caminho, corpo);
