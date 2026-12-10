import { lerValorMonetario, mascaraCpfDigitacao, mascararCpfLgpd, nomeResumido } from './formatacao';

describe('formatação', () => {
  it('aplica a máscara de CPF enquanto digita', () => {
    expect(mascaraCpfDigitacao('529')).toBe('529');
    expect(mascaraCpfDigitacao('5299822')).toBe('529.982.2');
    expect(mascaraCpfDigitacao('52998224725')).toBe('529.982.247-25');
    expect(mascaraCpfDigitacao('529982247259999')).toBe('529.982.247-25');
  });

  it('LGPD: mascara o CPF exibido', () => {
    expect(mascararCpfLgpd('52998224725')).toBe('***.982.247-**');
    expect(mascararCpfLgpd('123')).toBe('***.***.***-**');
  });

  it('LGPD: guarda só o nome e a inicial do sobrenome', () => {
    expect(nomeResumido('Maria da Silva')).toBe('Maria S.');
    expect(nomeResumido('Flora')).toBe('Flora');
  });

  it('entende valores no formato brasileiro e no formato com ponto', () => {
    expect(lerValorMonetario('1.234,56')).toBe(1234.56);
    expect(lerValorMonetario('R$ 600,00')).toBe(600);
    expect(lerValorMonetario('75.96')).toBe(75.96);
    expect(lerValorMonetario('1,234.56')).toBe(1234.56);
    expect(lerValorMonetario('')).toBeNull();
    expect(lerValorMonetario('12a')).toBeNull();
  });
});
