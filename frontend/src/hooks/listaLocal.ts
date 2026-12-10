import { useSyncExternalStore } from 'react';

/**
 * Lista guardada no navegador (localStorage), compartilhada entre as telas.
 * Usada para o que o back-end ainda não tem: lançamentos futuros e compras no cartão (demonstração).
 */
export function criarListaLocal<T extends { id: string }>(chave: string) {
  const ouvintes = new Set<() => void>();
  let cache: T[] | null = null;

  const ler = (): T[] => {
    if (cache) return cache;
    try {
      const bruto = JSON.parse(localStorage.getItem(chave) ?? '[]');
      cache = Array.isArray(bruto) ? bruto : [];
    } catch {
      cache = [];
    }
    return cache;
  };
  const gravar = (lista: T[]) => {
    cache = lista;
    try {
      localStorage.setItem(chave, JSON.stringify(lista));
    } catch {
      /* sem armazenamento: vale só até recarregar */
    }
    ouvintes.forEach((o) => o());
  };
  const assinar = (o: () => void) => {
    ouvintes.add(o);
    return () => ouvintes.delete(o);
  };

  return {
    usar: (): T[] => useSyncExternalStore(assinar, ler, ler),
    adicionar: (item: T) => gravar([...ler(), item]),
    remover: (id: string) => gravar(ler().filter((i) => i.id !== id)),
    ler,
    trocar: gravar,
  };
}

export const novoId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
