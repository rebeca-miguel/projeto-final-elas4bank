import { localAtual, tr } from '../i18n';

// Os formatadores seguem o idioma escolhido (pt-BR, en-US ou es-ES); o dinheiro continua sendo o real (R$).

export const soDigitos = (texto: string): string => texto.replace(/\D/g, '');

export const formatarMoeda = (valor: number): string => new Intl.NumberFormat(localAtual(), { style: 'currency', currency: 'BRL' }).format(valor);

/** LocalDateTime do Java ("2026-12-09T12:41:07.563") para "09/12/2026, 12:41". */
export const formatarDataHora = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(localAtual(), { dateStyle: 'short', timeStyle: 'short' }).format(d);
};

/** LocalDate do Java ("1995-05-10") para "10/05/1995". */
export const formatarData = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(localAtual(), { dateStyle: 'short', timeZone: 'UTC' }).format(d);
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
  // O último "." ou "," é o separador dos centavos: aceita 1.234,56 (BR/ES) e 1,234.56 (US).
  const ultimo = Math.max(limpo.lastIndexOf(','), limpo.lastIndexOf('.'));
  const normalizado = ultimo < 0 ? limpo : `${limpo.slice(0, ultimo).replace(/[.,]/g, '')}.${limpo.slice(ultimo + 1)}`;
  if (!/^-?\d+(\.\d+)?$/.test(normalizado)) return null;
  return Number(normalizado);
};

export const nomeTipoConta = (tipo: string): string => (tipo === 'CORRENTE' ? tr('Conta corrente') : tr('Conta poupança'));

export const nomeTipoTransacao: Record<string, string> = {
  DEPOSITO: 'Depósito',
  SAQUE: 'Saque',
  TRANSFERENCIA: 'Transferência',
};
