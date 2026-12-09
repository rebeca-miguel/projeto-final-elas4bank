import type { TipoConta } from './api/types';

// Configurações que dependem do back-end. Se o back mudar, ajuste só aqui.

/** Valor do enum TipoConta para poupança. */
export const TIPO_POUPANCA: TipoConta = 'POUPANCA';

/** Agência padrão do Elas4Bank. */
export const AGENCIA_PADRAO = '0001';

/** Endpoint da Eva (AssistenteController). */
export const CHAT_ENDPOINT = '/assistente';

/** Intervalo da verificação de status da API, em milissegundos. */
export const INTERVALO_STATUS_MS = 15_000;
