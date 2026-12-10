/** Pix, TED e pagamento de conta usam o mesmo back-end (TRANSFERENCIA ou SAQUE). A modalidade vai no começo da descrição: "[PIX] aluguel". */
export type Marca = 'PIX' | 'TED' | 'CONTA';

export const comMarca = (marca: Marca, descricao: string): string => `[${marca}] ${descricao}`.trim();

export function lerMarca(descricao: string | null): { marca: Marca | null; texto: string } {
  const texto = descricao ?? '';
  const m = /^\[(PIX|TED|CONTA)\]\s*/.exec(texto);
  return { marca: (m?.[1] as Marca | undefined) ?? null, texto: texto.replace(/^\[(PIX|TED|CONTA)\]\s*/, '') };
}

export const hojeIso = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
