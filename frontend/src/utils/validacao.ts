import { lerValorMonetario, soDigitos } from './formatacao';
import { tr } from '../i18n';

// Validações no front são para a experiência da usuária (erro na hora, antes de enviar).
// A validação que vale de verdade é a do back-end: o front nunca substitui o servidor.

export type Erros<T extends string> = Partial<Record<T, string>>;

/** CPF com 11 dígitos e dígitos verificadores corretos. */
export function cpfValido(cpf: string): boolean {
  const d = soDigitos(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const digito = (base: string) => {
    const soma = [...base].reduce((acc, n, i) => acc + Number(n) * (base.length + 1 - i), 0);
    const resto = 11 - (soma % 11);
    return resto >= 10 ? 0 : resto;
  };
  const d1 = digito(d.slice(0, 9));
  const d2 = digito(d.slice(0, 9) + d1);
  return d.endsWith(`${d1}${d2}`);
}

export const emailValido = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

/** Idade em anos completos na data de referência (padrão: hoje). */
export function idade(dataNascimento: string, hoje = new Date()): number {
  const [ano, mes, dia] = dataNascimento.split('-').map(Number);
  if (!ano || !mes || !dia) return Number.NaN;
  let anos = hoje.getFullYear() - ano;
  const aindaNaoFezAniversario = hoje.getMonth() + 1 < mes || (hoje.getMonth() + 1 === mes && hoje.getDate() < dia);
  if (aindaNaoFezAniversario) anos -= 1;
  return anos;
}

export type CampoCliente = 'nome' | 'cpf' | 'email' | 'dataNascimento';

export function validarCliente(dados: Record<CampoCliente, string>, hoje = new Date()): Erros<CampoCliente> {
  const erros: Erros<CampoCliente> = {};
  if (dados.nome.trim().length < 3) erros.nome = tr('Informe o nome completo.');
  if (!cpfValido(dados.cpf)) erros.cpf = tr('CPF inválido. Confira os 11 números.');
  if (!emailValido(dados.email)) erros.email = tr('Informe um e-mail válido.');
  if (!dados.dataNascimento) erros.dataNascimento = tr('Informe a data de nascimento.');
  else {
    const anos = idade(dados.dataNascimento, hoje);
    if (Number.isNaN(anos) || anos < 0) erros.dataNascimento = tr('A data de nascimento deve estar no passado.');
    else if (anos < 18) erros.dataNascimento = tr('É preciso ter pelo menos 18 anos para abrir conta.');
  }
  return erros;
}

export const numeroContaValido = (numero: string): boolean => /^\d{6}$/.test(soDigitos(numero)) && soDigitos(numero) === numero.trim();

/** Valor positivo com no máximo 2 casas decimais (não existe meio centavo). */
export function validarValor(texto: string): string | null {
  const valor = lerValorMonetario(texto);
  if (valor === null) return tr('Informe um valor válido, por exemplo 150,00.');
  if (valor <= 0) return tr('O valor deve ser maior que zero.');
  if (Math.round(valor * 100) !== valor * 100) return tr('Use no máximo 2 casas decimais.');
  return null;
}
