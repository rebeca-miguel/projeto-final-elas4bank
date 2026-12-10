import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { dicionario } from './dicionario';

export type Idioma = 'pt' | 'en' | 'es';

export const IDIOMAS: { codigo: Idioma; nome: string; bandeira: string; local: string }[] = [
  { codigo: 'pt', nome: 'Português', bandeira: '🇧🇷', local: 'pt-BR' },
  { codigo: 'en', nome: 'English', bandeira: '🇺🇸', local: 'en-US' },
  { codigo: 'es', nome: 'Español', bandeira: '🇪🇸', local: 'es-ES' },
];

const CHAVE = 'elas4bank.idioma';
let atual: Idioma = 'pt';

function lerSalvo(): Idioma {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo === 'en' || salvo === 'es' || salvo === 'pt') return salvo;
  } catch {
    /* sem armazenamento: usa português */
  }
  return 'pt';
}

/** Muda o idioma "de verdade" (usado também antes de desenhar a tela). */
export function definirIdioma(novo: Idioma) {
  atual = novo;
  if (typeof document !== 'undefined') document.documentElement.lang = IDIOMAS.find((i) => i.codigo === novo)?.local ?? 'pt-BR';
  try {
    localStorage.setItem(CHAVE, novo);
  } catch {
    /* vale só nesta visita */
  }
}

export const idiomaAtual = (): Idioma => atual;
export const localAtual = (): string => IDIOMAS.find((i) => i.codigo === atual)?.local ?? 'pt-BR';

/** Traduz um texto escrito em português. A chave é o próprio texto; sem tradução, aparece em português. {nome} é trocado pelos valores. */
export function tr(texto: string, valores?: Record<string, string | number | null | undefined>): string {
  const par = atual === 'pt' ? undefined : dicionario[texto];
  let saida = par ? (atual === 'en' ? par[0] : par[1]) : texto;
  if (valores) for (const [k, v] of Object.entries(valores)) saida = saida.split(`{${k}}`).join(String(v ?? ''));
  return saida;
}

interface Ctx {
  idioma: Idioma;
  mudar: (i: Idioma) => void;
}
const Contexto = createContext<Ctx>({ idioma: 'pt', mudar: () => undefined });

/** Aplica o idioma salvo antes de desenhar a tela. */
export function iniciarIdioma() {
  definirIdioma(lerSalvo());
}

/** Ao trocar o idioma, a árvore filha é desenhada de novo (key) para que todos os textos mudem. */
export function IdiomaProvider({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(() => {
    const salvo = lerSalvo();
    definirIdioma(salvo);
    return salvo;
  });
  const valor = useMemo(
    () => ({
      idioma,
      mudar: (i: Idioma) => {
        definirIdioma(i);
        setIdioma(i);
      },
    }),
    [idioma],
  );
  return (
    <Contexto.Provider value={valor}>{children}</Contexto.Provider>
  );
}

/** Ao trocar o idioma, o que está dentro é desenhado de novo (key) para que todos os textos mudem. */
export function Remontavel({ children }: { children: ReactNode }) {
  const { idioma } = useContext(Contexto);
  return <div key={idioma} className="idioma-raiz">{children}</div>;
}

export const useIdioma = (): Ctx => useContext(Contexto);
