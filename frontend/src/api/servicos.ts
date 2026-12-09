import { get, post } from './http';
import type {
  Cliente, PerguntaRequest, RespostaEva, ClienteRequest, Conta, ContaRequest, Transacao, TransacaoRequest, TransacaoResponse,
} from './types';
import { CHAT_ENDPOINT } from '../config';

// Um serviço por recurso da API. As telas nunca chamam fetch direto: sempre passam por aqui.

export const clientesApi = {
  listar: () => get<Cliente[]>('/clientes'),
  buscar: (id: number) => get<Cliente>(`/clientes/${id}`),
  cadastrar: (dados: ClienteRequest) => post<Cliente>('/clientes', dados),
};

export const contasApi = {
  buscar: (id: number) => get<Conta>(`/contas/${id}`),
  abrir: (dados: ContaRequest) => post<Conta>('/contas', dados),
};

export const transacoesApi = {
  processar: (dados: TransacaoRequest) => post<TransacaoResponse>('/transacoes', dados),
  extrato: (contaId: number) => get<Transacao[]>(`/transacoes/conta/${contaId}`),
};

export const evaApi = {
  perguntar: (dados: PerguntaRequest) => post<RespostaEva>(CHAT_ENDPOINT, dados),
};
