import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Operacoes } from './Operacoes';

const renderizar = () => render(<MemoryRouter><Operacoes /></MemoryRouter>);

describe('Tela de operações', () => {
  afterEach(() => vi.restoreAllMocks());

  it('valida os campos antes de chamar a API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Depositar' }));
    expect(screen.getByText('Informe o número da conta com 6 dígitos.')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('mostra o alerta do antifraude quando a transferência é bloqueada', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({
        erro: 'Violação de regra de negócio',
        mensagem: 'Transação bloqueada pelo antifraude: Transferência de valor alto na madrugada (00h às 03h), padrão típico de golpe.',
        detalhes: [],
      }), { status: 400 }),
    );
    renderizar();
    await userEvent.click(screen.getByRole('tab', { name: 'Transferência' }));
    await userEvent.type(screen.getByLabelText('Conta de origem'), '078884');
    await userEvent.type(screen.getByLabelText('Conta de destino'), '421076');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '600,00');
    await userEvent.click(screen.getByRole('button', { name: 'Transferir' }));
    expect(await screen.findByText('Transferência bloqueada pelo antifraude')).toBeInTheDocument();
    expect(screen.getByText(/padrão típico de golpe/)).toBeInTheDocument();
  });

  it('envia o JSON no formato do TransacaoRequestDTO', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ id: 1, tipo: 'SAQUE', valor: 50, dataHora: '2026-12-09T12:00:00', descricao: null, status: 'CONCLUIDA', contaOrigem: '078884', contaDestino: null }), { status: 201 }),
    );
    renderizar();
    await userEvent.click(screen.getByRole('tab', { name: 'Saque' }));
    await userEvent.type(screen.getByLabelText('Conta de origem'), '078884');
    await userEvent.type(screen.getByLabelText('Valor (R$)'), '50,00');
    await userEvent.click(screen.getByRole('button', { name: 'Sacar' }));
    expect(await screen.findByText('Saque concluído!')).toBeInTheDocument();
    const [, opcoes] = fetchSpy.mock.calls[0]!;
    expect(JSON.parse(String(opcoes?.body))).toEqual({ tipo: 'SAQUE', valor: 50, descricao: null, contaOrigem: '078884', contaDestino: null });
  });
});
