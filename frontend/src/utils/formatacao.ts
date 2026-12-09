const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' });

export const soDigitos = (texto: string): string => texto.replace(/\D/g, '');

export const formatarMoeda = (valor: number): string => moeda.format(valor);

/** LocalDateTime do Java ("2026-12-09T12:41:07.563") para "09/12/2026, 12:41". */
export const formatarDataHora = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : dataHora.format(d);
};

/** LocalDate do Java ("1995-05-10") para "10/05/1995". */
export const formatarData = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : data.format(d);
};

/** Máscara de digitação: 52998224725 → 529.982.247-25 */
export const mascaraCpfDigitacao = (texto: string): string => {
  const d = soDigitos(texto).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
};

/**
 * LGPD (minimização de dados): exibe só o miolo do CPF.
 * 52998224725 → ***.982.247-**
 */
export const mascararCpfLgpd = (cpf: string): string => {
  const d = soDigitos(cpf);
  if (d.length !== 11) return '***.***.***-**';
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
};

/** Mostra só o nome e a inicial do último sobrenome: "Maria da Silva" → "Maria S." */
export const nomeResumido = (nome: string): string => {
  const partes = nome.trim().split(/\s+/);
  if (partes.length < 2) return partes[0] ?? '';
  return `${partes[0]} ${partes[partes.length - 1]?.charAt(0).toUpperCase()}.`;
};

/**
 * Converte o valor digitado (aceita "1.234,56", "1234,56" ou "1234.56") em número.
 * Devolve null se não for um número válido.
 */
export const lerValorMonetario = (texto: string): number | null => {
  const limpo = texto.trim().replace(/\s|R\$/g, '');
  if (!limpo) return null;
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  if (!/^-?\d+(\.\d+)?$/.test(normalizado)) return null;
  return Number(normalizado);
};

export const nomeTipoConta = (tipo: string): string => (tipo === 'CORRENTE' ? 'Conta corrente' : 'Conta poupança');

export const nomeTipoTransacao: Record<string, string> = {
  DEPOSITO: 'Depósito',
  SAQUE: 'Saque',
  TRANSFERENCIA: 'Transferência',
};
