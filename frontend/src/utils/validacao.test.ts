import { cpfValido, idade, numeroContaValido, validarCliente, validarValor } from './validacao';

describe('cpfValido', () => {
  it('aceita CPF válido com ou sem pontuação', () => {
    expect(cpfValido('52998224725')).toBe(true);
    expect(cpfValido('529.982.247-25')).toBe(true);
  });
  it('recusa dígito verificador errado, tamanho errado e números repetidos', () => {
    expect(cpfValido('52998224726')).toBe(false);
    expect(cpfValido('5299822472')).toBe(false);
    expect(cpfValido('11111111111')).toBe(false);
    expect(cpfValido('AB136798709')).toBe(false);
  });
});

describe('maioridade (valor limite)', () => {
  const hoje = new Date(2026, 11, 9); // 09/12/2026
  it('17 anos e 364 dias ainda é menor', () => {
    expect(idade('2008-12-10', hoje)).toBe(17);
  });
  it('faz 18 anos hoje', () => {
    expect(idade('2008-12-09', hoje)).toBe(18);
  });
  it('validarCliente barra menor de idade e aceita 18 anos', () => {
    const base = { nome: 'Maria Silva', cpf: '52998224725', email: 'maria@email.com' };
    expect(validarCliente({ ...base, dataNascimento: '2008-12-10' }, hoje).dataNascimento).toMatch(/18 anos/);
    expect(validarCliente({ ...base, dataNascimento: '2008-12-09' }, hoje)).toEqual({});
  });
  it('barra data no futuro', () => {
    const base = { nome: 'Maria Silva', cpf: '52998224725', email: 'maria@email.com' };
    expect(validarCliente({ ...base, dataNascimento: '2030-01-01' }, hoje).dataNascimento).toMatch(/passado/);
  });
});

describe('validarValor', () => {
  it('aceita valores positivos com até 2 casas', () => {
    expect(validarValor('0,01')).toBeNull();
    expect(validarValor('1.234,56')).toBeNull();
    expect(validarValor('100.01')).toBeNull();
  });
  it('recusa zero, negativo, texto e meio centavo', () => {
    expect(validarValor('0')).toMatch(/maior que zero/);
    expect(validarValor('-50')).toMatch(/maior que zero/);
    expect(validarValor('abc')).toMatch(/válido/);
    expect(validarValor('10,555')).toMatch(/2 casas/);
  });
});

describe('numeroContaValido', () => {
  it('exige exatamente 6 dígitos', () => {
    expect(numeroContaValido('078884')).toBe(true);
    expect(numeroContaValido('78884')).toBe(false);
    expect(numeroContaValido('07888a')).toBe(false);
  });
});
