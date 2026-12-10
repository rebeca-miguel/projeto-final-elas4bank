import { criarListaLocal } from './listaLocal';

export interface Lancamento {
  id: string;
  conta: string; // número da conta
  tipo: 'TED' | 'CONTA';
  descricao: string;
  valor: number;
  data: string; // yyyy-MM-dd
  destino?: string; // conta de destino (TED)
}

export const lancamentos = criarListaLocal<Lancamento>('elas4bank.lancamentos');

export interface CompraCartao {
  id: string;
  conta: string;
  estabelecimento: string;
  valor: number;
  data: string; // ISO
}

export const comprasCartao = criarListaLocal<CompraCartao>('elas4bank.compras-cartao');
