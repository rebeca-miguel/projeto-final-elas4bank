import { useCallback, useSyncExternalStore } from 'react';
import { useContasSalvas, type ContaSalva } from './useContasSalvas';

/** Qual das contas da cliente está em uso no menu (a primeira, até ela escolher outra). */
const CHAVE = 'elas4bank.conta-ativa';
const ouvintes = new Set<() => void>();

const ler = (): string | null => {
  try {
    return sessionStorage.getItem(CHAVE);
  } catch {
    return null;
  }
};

const assinar = (o: () => void) => {
  ouvintes.add(o);
  return () => ouvintes.delete(o);
};

export function useContaAtiva(): { conta: ContaSalva | undefined; contas: ContaSalva[]; escolher: (id: number) => void } {
  const { contas } = useContasSalvas();
  const escolhida = useSyncExternalStore(assinar, ler, ler);
  const escolher = useCallback((id: number) => {
    try {
      sessionStorage.setItem(CHAVE, String(id));
    } catch {
      /* sem armazenamento: a escolha vale só até recarregar */
    }
    ouvintes.forEach((o) => o());
  }, []);
  const conta = contas.find((c) => String(c.id) === escolhida) ?? contas[0];
  return { conta, contas, escolher };
}
