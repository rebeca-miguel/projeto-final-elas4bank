import { useCallback, useSyncExternalStore } from 'react';
import type { Conta, TipoConta } from '../api/types';
import { nomeResumido } from '../utils/formatacao';

/**
 * Lista das contas abertas neste navegador (o back-end ainda não tem um endpoint que liste contas).
 * LGPD: guardamos apenas o necessário para a tela (id, número, tipo e nome resumido). Nada de CPF.
 */
export interface ContaSalva {
  id: number;
  numeroConta: string;
  agencia?: string;
  tipoConta: TipoConta;
  titular: string;
}

const CHAVE = 'elas4bank.contas';
const ouvintes = new Set<() => void>();
let cache: ContaSalva[] | null = null;

function ler(): ContaSalva[] {
  if (cache) return cache;
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    cache = Array.isArray(bruto) ? bruto.filter((c) => typeof c?.id === 'number' && typeof c?.numeroConta === 'string') : [];
  } catch {
    cache = []; // armazenamento indisponível ou corrompido: segue com a lista vazia
  }
  return cache;
}

function gravar(lista: ContaSalva[]) {
  cache = lista;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
  } catch {
    /* sem armazenamento: a lista vale só enquanto a página estiver aberta */
  }
  ouvintes.forEach((o) => o());
}

const assinar = (ouvinte: () => void) => {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
};

/** Troca a lista fora de um componente (login e saída). */
export const definirContasSalvas = (lista: ContaSalva[]) => gravar(lista);

export function useContasSalvas() {
  const contas = useSyncExternalStore(assinar, ler, ler);

  const adicionar = useCallback((conta: Conta) => {
    const nova: ContaSalva = {
      id: conta.id,
      numeroConta: conta.numeroConta,
      agencia: conta.agencia,
      tipoConta: conta.tipoConta,
      titular: nomeResumido(conta.cliente?.nome ?? ''),
    };
    gravar([...ler().filter((c) => c.id !== conta.id), nova]);
  }, []);

  const limpar = useCallback(() => gravar([]), []);

  /** Troca a lista inteira (usado no login: a cliente passa a ver só as contas dela). */
  const definir = useCallback((lista: ContaSalva[]) => gravar(lista), []);

  return { contas, adicionar, limpar, definir };
}
