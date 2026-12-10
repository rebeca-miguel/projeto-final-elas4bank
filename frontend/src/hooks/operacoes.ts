import { criarListaLocal } from './listaLocal';
import type { TransacaoRequest } from '../api/types';
import type { Marca } from '../utils/modalidade';

export type StatusOperacao = 'APROVADA' | 'SUSPEITA' | 'GOLPE';
export type CanalAprovacao = 'PRESENCIAL' | 'TELEFONE';

/**
 * Registro local de uma operação que a atendente precisa acompanhar (demonstração: fica no navegador).
 * - SUSPEITA: não saiu da conta (antifraude bloqueou ou o destino está na lista negra). `payload` guarda o pedido para tentar de novo na aprovação.
 * - GOLPE: operação confirmada como golpe (pela cliente ou pela atendente). Se veio da API, `apiId` liga ao extrato.
 * - APROVADA: só aparece aqui quando a atendente aprovou (guarda quem e por qual canal).
 * Operações normais do extrato não precisam de registro: contam como APROVADAS.
 */
export interface Operacao {
  id: string;
  apiId?: number;
  dataHora: string;
  contaOrigem: string;
  nomeOrigem?: string;
  contaDestino: string;
  nomeDestino?: string;
  cpfDestino?: string;
  valor: number;
  modalidade: Marca | null;
  descricao: string;
  status: StatusOperacao;
  motivo?: string;
  origem: 'AUTO' | 'CLIENTE' | 'ATENDENTE';
  aprovadaPor?: string;
  canal?: CanalAprovacao;
  observacao?: string;
  payload?: TransacaoRequest;
}

export const operacoes = criarListaLocal<Operacao>('elas4bank.operacoes');

export const rotuloModalidade = (m: Marca | null, tipo?: string): string =>
  m === 'PIX' ? 'Pix' : m === 'TED' ? 'TED' : m === 'CONTA' ? 'Conta' : tipo ?? '—';
