import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { conferirSenha } from '../auth/senhas';
import { EsqueciSenha } from './EsqueciSenha';

describe('Esqueci a senha', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('confirma com código no e-mail e grava a nova senha', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify([{ id: 1, nome: 'Maria Souza', cpf: '52998224725', email: 'maria@email.com', dataNascimento: '1990-01-01' }]), { status: 200 }),
    );
    render(<MemoryRouter><EsqueciSenha aoVoltar={() => undefined} /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText('CPF'), '52998224725');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Enviar código' }));
    await userEvent.type(screen.getByLabelText('Código de 6 dígitos'), screen.getByTestId('codigo-demo').textContent ?? '');
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    await userEvent.type(screen.getByLabelText('Nova senha'), 'segredo1');
    await userEvent.type(screen.getByLabelText('Repita a senha'), 'segredo1');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' }));
    expect(await screen.findByText('Senha alterada!')).toBeInTheDocument();
    expect(await conferirSenha('52998224725', 'segredo1')).toBe('ok');
  });

  it('avisa quando o CPF não existe', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response('[]', { status: 200 }));
    render(<MemoryRouter><EsqueciSenha aoVoltar={() => undefined} /></MemoryRouter>);
    await userEvent.type(screen.getByLabelText('CPF'), '52998224725');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByText(/Não encontramos esse CPF/)).toBeInTheDocument();
  });
});
