import { get, patch, post } from './http';
import type {
  Cartao, CartaoRequest, Cliente, ContaResumo, PerguntaRequest, RespostaEva, ClienteRequest, Conta, ContaRequest, Transacao, TransacaoRequest, TransacaoResponse,
} from './types';
import { CHAT_ENDPOINT } from '../config';

// Um serviço por recurso da API. As telas nunca chamam fetch direto: sempre passam por aqui.

export const clientesApi = {
  listar: () => get<Cliente[]>('/clientes'),
  buscar: (id: number) => get<Cliente>(`/clientes/${id}`),
  cadastrar: (dados: ClienteRequest) => post<Cliente>('/clientes', dados),
};

export const contasApi = {
  listar: () => get<ContaResumo[]>('/contas'),
  buscar: (id: number) => get<Conta>(`/contas/${id}`),
  abrir: (dados: ContaRequest) => post<Conta>('/contas', dados),
};

export const transacoesApi = {
  processar: (dados: TransacaoRequest) => post<TransacaoResponse>('/transacoes', dados),
  extrato: (contaId: number) => get<Transacao[]>(`/transacoes/conta/${contaId}`),
};

export const cartoesApi = {
  emitir: (dados: CartaoRequest) => post<Cartao>('/cartoes', dados),
  daConta: (numeroConta: string) => get<Cartao[]>(`/cartoes/conta/${numeroConta}`),
  bloquear: (id: number) => patch<Cartao>(`/cartoes/${id}/bloquear`),
  desbloquear: (id: number) => patch<Cartao>(`/cartoes/${id}/desbloquear`),
};

export const evaApi = {
  perguntar: (dados: PerguntaRequest) => post<RespostaEva>(CHAT_ENDPOINT, dados),
};
