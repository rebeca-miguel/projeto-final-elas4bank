import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import { listaNegra } from '../hooks/listaNegra';
import { operacoes } from '../hooks/operacoes';
import { OperacoesAtendente } from './OperacoesAtendente';

const json = (corpo: unknown) => new Response(JSON.stringify(corpo), { status: 200, headers: { 'Content-Type': 'application/json' } });

describe('Operações da atendente', () => {
  afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear(); localStorage.clear(); operacoes.trocar([]); listaNegra.trocar([]); });

  it('mostra a suspeita com alerta de lista negra e só aprova depois de confirmar identidade e autorização', async () => {
    sessionStorage.setItem('elas4bank.sessao', JSON.stringify({ papel: 'atendente', nome: 'Atendente' }));
    listaNegra.trocar([{ id: 'ln-222222', conta: '222222', nome: 'Golpista', operacoes: ['x', 'y'], motivos: [], ultima: '2026-12-01T10:00:00' }]);
    operacoes.trocar([{
      id: 's1', dataHora: '2026-12-09T09:00:00', contaOrigem: '111111', nomeOrigem: 'Ana', contaDestino: '222222', valor: 3000, modalidade: 'PIX',
      descricao: '', status: 'SUSPEITA', origem: 'AUTO', motivo: 'Destino com denúncias de golpe',
      payload: { tipo: 'TRANSFERENCIA', valor: 3000, descricao: '[PIX] ', contaOrigem: '111111', contaDestino: '222222' },
    }]);
    const posts: unknown[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      if (init?.method === 'POST') { posts.push(JSON.parse(String(init.body))); return json({ id: 9, tipo: 'TRANSFERENCIA', valor: 3000, dataHora: '2026-12-09T10:00:00', descricao: '', status: 'OK', contaOrigem: '111111', contaDestino: '222222' }); }
      if (String(url).endsWith('/contas')) return json([]);
      return json([]);
    });
    render(<MemoryRouter><AuthProvider><OperacoesAtendente /></AuthProvider></MemoryRouter>);

    const suspeitas = await screen.findByTestId('painel-alerta');
    expect(within(suspeitas).getByText('Destino na lista negra (2 denúncias)')).toBeInTheDocument();
    expect(screen.getByText(/1 operação\(ões\) para destino com histórico de golpe/)).toBeInTheDocument();

    await userEvent.click(within(suspeitas).getByRole('button', { name: 'Aprovar' }));
    const botao = screen.getByRole('button', { name: 'Aprovar operação' });
    expect(botao).toBeDisabled();
    await userEvent.click(screen.getByLabelText('Por telefone'));
    await userEvent.click(screen.getByLabelText('Confirmei a identidade da cliente'));
    await userEvent.click(screen.getByLabelText('A cliente autorizou esta operação'));
    expect(botao).toBeDisabled(); // falta a ciência do histórico
    await userEvent.click(screen.getByLabelText('Estou ciente do histórico de denúncias deste destino'));
    await userEvent.click(botao);

    expect(posts[0]).toMatchObject({ aprovadaPeloAtendente: true, canalAprovacao: 'TELEFONE', valor: 3000 });
    expect(operacoes.ler()[0]).toMatchObject({ status: 'APROVADA', canal: 'TELEFONE', apiId: 9 });
  });

  it('marcar como golpe move para Golpes e põe o destino na lista negra', async () => {
    sessionStorage.setItem('elas4bank.sessao', JSON.stringify({ papel: 'atendente', nome: 'Atendente' }));
    operacoes.trocar([{ id: 's1', dataHora: '2026-12-09T09:00:00', contaOrigem: '111111', contaDestino: '333333', nomeDestino: 'Fulana', valor: 50, modalidade: 'PIX', descricao: '', status: 'SUSPEITA', origem: 'AUTO' }]);
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => json([]));
    render(<MemoryRouter><AuthProvider><OperacoesAtendente /></AuthProvider></MemoryRouter>);
    await userEvent.click(await screen.findByRole('button', { name: 'É golpe' }));
    expect(within(screen.getByTestId('painel-perigo')).getByText('333333')).toBeInTheDocument();
    expect(listaNegra.ler()[0]).toMatchObject({ conta: '333333', nome: 'Fulana' });
  });
});
