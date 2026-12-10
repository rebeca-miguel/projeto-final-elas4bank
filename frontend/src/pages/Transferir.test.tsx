import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import { listaNegra } from '../hooks/listaNegra';
import { operacoes } from '../hooks/operacoes';
import { Transferir } from './Transferir';

const conta = { id: 7, numeroConta: '078884', agencia: '0001', tipoConta: 'CORRENTE', titular: 'Maria S.' };
// A cliente da sessão tem celular seguro: o código chega por SMS (aqui, na caixa de demonstração).
const confirmarComToken = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Enviar código' }));
  await userEvent.type(screen.getByLabelText('Código de 6 dígitos'), screen.getByTestId('codigo-demo').textContent ?? '');
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
};

const renderizar = (modalidade: 'PIX' | 'TED') => {
  localStorage.setItem('elas4bank.contas', JSON.stringify([conta]));
  sessionStorage.setItem('elas4bank.sessao', JSON.stringify({ papel: 'cliente', nome: 'Maria Souza', clienteId: 1 }));
  localStorage.setItem('elas4bank.celulares', JSON.stringify({ 1: '11987654321' }));
  return render(<MemoryRouter><AuthProvider><Transferir modalidade={modalidade} /></AuthProvider></MemoryRouter>);
};

describe('Pix e TED', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
    operacoes.trocar([]);
    listaNegra.trocar([]);
  });

  it('não envia o Pix com código errado e bloqueia depois de 3 erros', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}', { status: 200 }));
    renderizar('PIX');
    await userEvent.type(screen.getByLabelText(/Chave Pix/), '421076');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '50,00');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enviar código' }));
    const certo = screen.getByTestId('codigo-demo').textContent ?? '';
    const errado = certo === '000000' ? '111111' : '000000';
    for (let i = 0; i < 3; i++) {
      await userEvent.clear(screen.getByLabelText('Código de 6 dígitos'));
      await userEvent.type(screen.getByLabelText('Código de 6 dígitos'), errado);
      await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    }
    expect(screen.getByText('Muitas tentativas. Peça um novo código.')).toBeInTheDocument();
    expect(fetchSpy.mock.calls.some(([, o]) => o?.method === 'POST')).toBe(false);
  });

  it('valida os campos antes de chamar a API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderizar('PIX');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    expect(screen.getByText('Informe o número da conta com 6 dígitos.')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('não deixa transferir para a própria conta', async () => {
    renderizar('PIX');
    await userEvent.type(screen.getByLabelText(/Chave Pix/), '078884');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '10,00');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    expect(screen.getByText('A conta de destino deve ser diferente da sua.')).toBeInTheDocument();
  });

  it('mostra o alerta do antifraude quando é bloqueada', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify({ erro: 'Violação de regra de negócio', mensagem: 'Transação bloqueada pelo antifraude: Transferência de valor alto na madrugada (00h às 03h), padrão típico de golpe.', detalhes: [] }), { status: 400 }),
    );
    renderizar('PIX');
    await userEvent.type(screen.getByLabelText(/Chave Pix/), '421076');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '600,00');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    await confirmarComToken();
    expect(await screen.findByText('Transferência bloqueada pelo antifraude')).toBeInTheDocument();
  });

  it('quando o antifraude barra, a operação vai para a atendente como suspeita', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify({ erro: 'Violação de regra de negócio', mensagem: 'Transação bloqueada pelo antifraude: valor alto.', detalhes: [] }), { status: 400 }),
    );
    renderizar('PIX');
    await userEvent.type(screen.getByLabelText(/Chave Pix/), '421076');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '600,00');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    await confirmarComToken();
    expect(await screen.findByText('Operação em análise')).toBeInTheDocument();
    const [o] = operacoes.ler();
    expect(o).toMatchObject({ status: 'SUSPEITA', contaDestino: '421076', valor: 600, modalidade: 'PIX', payload: { contaOrigem: '078884' } });
  });

  it('destino na lista negra não chama a API: fica suspeita para a atendente', async () => {
    listaNegra.trocar([{ id: 'ln-421076', conta: '421076', operacoes: ['a'], motivos: [], ultima: '2026-12-01T10:00:00' }]);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('[]', { status: 200 }));
    renderizar('PIX');
    await userEvent.type(screen.getByLabelText(/Chave Pix/), '421076');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '50,00');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    await confirmarComToken();
    expect(await screen.findByText('Operação em análise')).toBeInTheDocument();
    expect(fetchSpy.mock.calls.some(([, o]) => o?.method === 'POST')).toBe(false);
    expect(operacoes.ler()[0]).toMatchObject({ status: 'SUSPEITA', motivo: 'Destino com denúncias de golpe' });
  });

  it('Pix envia a conta do menu como origem e marca a modalidade na descrição', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify({ id: 1, tipo: 'TRANSFERENCIA', valor: 50, dataHora: '2026-12-09T12:00:00', descricao: '[PIX] aluguel', status: 'CONCLUIDA', contaOrigem: '078884', contaDestino: '421076' }), { status: 201 }),
    );
    renderizar('PIX');
    await userEvent.type(screen.getByLabelText(/Chave Pix/), '421076');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '50,00');
    await userEvent.type(screen.getByLabelText('Descrição (opcional)'), 'aluguel');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar Pix' }));
    await confirmarComToken();
    expect(await screen.findByText('Pix enviado!')).toBeInTheDocument();
    const [, opcoes] = fetchSpy.mock.calls.find(([, o]) => o?.method === 'POST')!;
    expect(JSON.parse(String(opcoes?.body))).toEqual({ tipo: 'TRANSFERENCIA', valor: 50, descricao: '[PIX] aluguel', contaOrigem: '078884', contaDestino: '421076' });
  });

  it('TED com data futura vira lançamento futuro e não chama a API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderizar('TED');
    await userEvent.type(screen.getByLabelText('Conta de destino'), '421076');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '80,00');
    await userEvent.type(screen.getByLabelText(/Agendar para/), '2999-01-01');
    await userEvent.click(screen.getByRole('button', { name: 'Agendar TED' }));
    await confirmarComToken();
    expect(await screen.findByText('TED agendada!')).toBeInTheDocument();
    expect(fetchSpy.mock.calls.some(([, o]) => o?.method === 'POST')).toBe(false);
    expect(JSON.parse(localStorage.getItem('elas4bank.lancamentos') ?? '[]')).toHaveLength(1);
  });
});
