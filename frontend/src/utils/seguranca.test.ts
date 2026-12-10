import { celularValido, mascaraCelularDigitacao, mascararCelular, mascararEmail, gerarCodigo } from './seguranca';

describe('segurança do token', () => {
  it('valida e mascara o celular', () => {
    expect(celularValido('(11) 98765-4321')).toBe(true);
    expect(celularValido('1198765')).toBe(false);
    expect(mascaraCelularDigitacao('11987654321')).toBe('(11) 98765-4321');
    expect(mascararCelular('11987654321')).toBe('(11) *****-4321');
  });
  it('mascara o e-mail e gera código de 6 dígitos', () => {
    expect(mascararEmail('maria@email.com')).toBe('m***@email.com');
    expect(gerarCodigo()).toMatch(/^\d{6}$/);
  });
});
