import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Cartao } from './Cartao';
import { Deposito } from './Deposito';

const conta = { id: 7, numeroConta: '078884', agencia: '0001', tipoConta: 'CORRENTE', titular: 'Maria S.' };
const comConta = () => localStorage.setItem('elas4bank.contas', JSON.stringify([conta]));

describe('Depósito', () => {
  afterEach(() => vi.restoreAllMocks());

  it('valida o valor antes de chamar a API', async () => {
    comConta();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<MemoryRouter><Deposito /></MemoryRouter>);
    await userEvent.click(screen.getByRole('button', { name: 'Depositar' }));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('envia o depósito para a conta do menu', async () => {
    comConta();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ id: 1, tipo: 'DEPOSITO', valor: 200, dataHora: '2026-12-09T12:00:00', descricao: 'Depósito', status: 'CONCLUIDA', contaOrigem: null, contaDestino: '078884' }), { status: 201 }),
    );
    render(<MemoryRouter><Deposito /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '200,00');
    await userEvent.click(screen.getByRole('button', { name: 'Depositar' }));
    expect(await screen.findByText('Depósito concluído!')).toBeInTheDocument();
    const [, opcoes] = fetchSpy.mock.calls[0]!;
    expect(JSON.parse(String(opcoes?.body))).toEqual({ tipo: 'DEPOSITO', valor: 200, descricao: 'Depósito', contaOrigem: null, contaDestino: '078884' });
  });
});

describe('Solicitar cartão', () => {
  afterEach(() => vi.restoreAllMocks());

  it('emite um cartão de crédito com o limite escolhido', async () => {
    comConta();
    const novo = { id: 3, numeroCartao: '4532 1111 2222 3333', tipoCartao: 'CREDITO', nomeTitular: 'MARIA', validade: '2031-12-09', limite: 2000, bloqueado: false, numeroConta: '078884' };
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) =>
      init?.method === 'POST' ? new Response(JSON.stringify(novo), { status: 201 }) : new Response('[]', { status: 200 }),
    );
    render(<MemoryRouter><Cartao /></MemoryRouter>);
    await userEvent.click(await screen.findByRole('radio', { name: 'Crédito' }));
    await userEvent.selectOptions(screen.getByLabelText('Limite desejado'), '2000');
    await userEvent.click(screen.getByRole('button', { name: 'Solicitar cartão' }));
    expect(await screen.findByText('Cartão emitido!')).toBeInTheDocument();
    const chamada = fetchSpy.mock.calls.find(([, i]) => i?.method === 'POST')!;
    expect(JSON.parse(String(chamada[1]?.body))).toEqual({ numeroConta: '078884', tipoCartao: 'CREDITO', limite: 2000 });
  });
});
