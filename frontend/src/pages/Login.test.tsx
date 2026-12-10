import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../auth/AuthContext';
import { guardarSenha } from '../auth/senhas';
import { Login } from './Login';
import { LoginAtendente } from './LoginAtendente';

let clientes: unknown[];
let contas: unknown[];

beforeEach(() => {
  clientes = [{ id: 1, nome: 'Maria da Silva', cpf: '52998224725', email: 'm@x.com', dataNascimento: '1995-05-10' }];
  contas = [{ id: 7, numeroConta: '123456', agencia: '0001', tipoConta: 'CORRENTE', saldo: 10, dataAbertura: '2026-01-01T10:00:00', clienteId: 1, nomeCliente: 'Maria da Silva' }];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const caminho = new URL(url, 'http://x').pathname;
    if (init?.method === 'POST' && caminho === '/clientes') {
      const novo = { ...JSON.parse(String(init.body)), id: 2 };
      clientes.push(novo);
      return new Response(JSON.stringify(novo), { status: 201 });
    }
    if (init?.method === 'POST' && caminho === '/contas') {
      const c = { id: 9, numeroConta: '999999', agencia: '0001', tipoConta: JSON.parse(String(init.body)).tipoConta, saldo: 0, dataAbertura: '2026-12-09T10:00:00', clienteId: 2, nomeCliente: 'Julia Teste' };
      contas.push(c);
      return new Response(JSON.stringify(c), { status: 201 });
    }
    return new Response(JSON.stringify(caminho === '/clientes' ? clientes : contas), { status: 200 });
  }));
});
afterEach(() => vi.unstubAllGlobals());

const sessao = () => JSON.parse(sessionStorage.getItem('elas4bank.sessao') ?? 'null');
const montar = (tela: 'cliente' | 'atendente' = 'cliente') =>
  render(
    <MemoryRouter>
      <AuthProvider>{tela === 'cliente' ? <Login /> : <LoginAtendente />}</AuthProvider>
    </MemoryRouter>,
  );

describe('Login da cliente', () => {
  it('entra com CPF e senha certos e vê só as contas dela', async () => {
    await guardarSenha('52998224725', 'segredo1');
    montar();
    await userEvent.type(screen.getByLabelText('CPF'), '52998224725');
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo1');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(sessao()?.clienteId).toBe(1));
    expect(JSON.parse(localStorage.getItem('elas4bank.contas') ?? '[]')).toHaveLength(1);
  });

  it('recusa senha errada', async () => {
    await guardarSenha('52998224725', 'segredo1');
    montar();
    await userEvent.type(screen.getByLabelText('CPF'), '52998224725');
    await userEvent.type(screen.getByLabelText('Senha'), 'outra-coisa');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('CPF ou senha incorretos');
    expect(sessao()).toBeNull();
  });

  it('avisa quando o CPF não tem senha neste navegador', async () => {
    montar();
    await userEvent.type(screen.getByLabelText('CPF'), '52998224725');
    await userEvent.type(screen.getByLabelText('Senha'), 'qualquer');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('não tem senha neste navegador');
  });

  it('cria a conta, mostra a conta criada e só entra ao clicar em "Entrar no banco"', async () => {
    montar();
    await userEvent.click(screen.getByRole('tab', { name: 'Criar conta' }));
    await userEvent.type(screen.getByLabelText('Nome completo'), 'Julia Teste');
    await userEvent.type(screen.getByLabelText('CPF'), '11144477735');
    await userEvent.type(screen.getByLabelText('E-mail'), 'julia@x.com');
    await userEvent.type(screen.getByLabelText('Data de nascimento'), '1992-04-04');
    await userEvent.type(screen.getByLabelText('Crie uma senha'), 'segredo1');
    await userEvent.type(screen.getByLabelText('Repita a senha'), 'segredo1');
    await userEvent.click(screen.getByRole('radio', { name: /poupança/i }));
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText('Conta criada com sucesso!')).toBeInTheDocument();
    expect(screen.getByText('999999')).toBeInTheDocument();
    expect(screen.getByText('Conta poupança')).toBeInTheDocument();
    expect(sessao()).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Entrar no banco' }));
    await waitFor(() => expect(sessao()?.clienteId).toBe(2));
  });

  it('não deixa criar conta com senhas diferentes', async () => {
    montar();
    await userEvent.click(screen.getByRole('tab', { name: 'Criar conta' }));
    await userEvent.type(screen.getByLabelText('Crie uma senha'), 'segredo1');
    await userEvent.type(screen.getByLabelText('Repita a senha'), 'segredo2');
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(screen.getByText('As senhas não são iguais.')).toBeInTheDocument();
  });
});

describe('Login da atendente (tela separada)', () => {
  it('recusa senha errada', async () => {
    montar('atendente');
    await userEvent.type(screen.getByLabelText('Usuário'), 'atendente');
    await userEvent.type(screen.getByLabelText('Senha'), 'errada');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Usuário ou senha incorretos');
  });

  it('entra com o usuário e a senha de demonstração', async () => {
    montar('atendente');
    await userEvent.type(screen.getByLabelText('Usuário'), 'atendente');
    await userEvent.type(screen.getByLabelText('Senha'), 'elas4bank');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(sessao()?.papel).toBe('atendente'));
  });
});
