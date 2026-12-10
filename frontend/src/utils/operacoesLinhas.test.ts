import type { Transacao } from '../api/types';
import { acharNaLista, somarDenuncia, type DestinoSuspeito } from '../hooks/listaNegra';
import type { Operacao } from '../hooks/operacoes';
import { montarLinhas, porStatus } from './operacoesLinhas';

const conta = (id: number, numero: string, nome: string, cpf: string) => ({ id, numeroConta: numero, agencia: '0001', tipoConta: 'CORRENTE', saldo: 0, bloqueada: false, dataAbertura: '', cliente: { id, nome, cpf, email: '', dataNascimento: '' } }) as never;
const tx = (id: number, de: string, para: string): Transacao => ({ id, tipo: 'TRANSFERENCIA', valor: 100, dataHora: `2026-12-0${id}T10:00:00`, descricao: '[PIX] teste', contaOrigem: conta(1, de, 'Ana', '11111111111'), contaDestino: conta(2, para, 'Bia', '22222222222') });

describe('lista negra', () => {
  it('soma denúncias sem repetir a mesma operação', () => {
    let l: DestinoSuspeito[] = [];
    l = somarDenuncia(l, { conta: '222222', cpf: '22222222222' }, 'api-1', 'golpe');
    l = somarDenuncia(l, { conta: '222222' }, 'api-1', 'golpe');
    l = somarDenuncia(l, { conta: '222222' }, 'api-2', 'outro');
    expect(l).toHaveLength(1);
    expect(l[0]?.operacoes).toEqual(['api-1', 'api-2']);
  });
  it('acha pela conta ou pelo CPF (outra conta da mesma pessoa)', () => {
    const l = somarDenuncia([], { conta: '222222', cpf: '22222222222' }, 'a', 'm');
    expect(acharNaLista(l, { conta: '222222' })).toBeDefined();
    expect(acharNaLista(l, { conta: '999999', cpf: '22222222222' })).toBeDefined();
    expect(acharNaLista(l, { conta: '999999', cpf: '33333333333' })).toBeUndefined();
  });
});

describe('montarLinhas', () => {
  it('junta as duas contas sem repetir, e separa por categoria', () => {
    const suspeita: Operacao = { id: 's1', dataHora: '2026-12-09T09:00:00', contaOrigem: '111111', contaDestino: '222222', valor: 3000, modalidade: 'PIX', descricao: '', status: 'SUSPEITA', origem: 'AUTO' };
    const golpe: Operacao = { id: 'g1', apiId: 2, dataHora: '', contaOrigem: '111111', contaDestino: '222222', valor: 100, modalidade: 'PIX', descricao: '', status: 'GOLPE', origem: 'CLIENTE' };
    const lista = somarDenuncia([], { conta: '222222' }, 'api-2', 'm');
    const linhas = montarLinhas([tx(1, '111111', '222222'), tx(1, '111111', '222222'), tx(2, '111111', '222222')], [suspeita, golpe], lista);
    expect(linhas).toHaveLength(3);
    expect(porStatus(linhas, 'APROVADA')).toHaveLength(1);
    expect(porStatus(linhas, 'GOLPE')).toHaveLength(1);
    const s = porStatus(linhas, 'SUSPEITA');
    expect(s).toHaveLength(1);
    expect(s[0]?.denunciado?.conta).toBe('222222');
  });
});
