import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Acessibilidade } from './Acessibilidade';

describe('Acessibilidade', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-contraste-alto');
    document.documentElement.removeAttribute('data-sem-animacao');
    document.documentElement.style.fontSize = '';
  });

  it('aumenta a letra, liga o alto contraste e lembra a escolha', async () => {
    render(<Acessibilidade />);
    await userEvent.click(screen.getByRole('button', { name: 'Acessibilidade' }));
    await userEvent.click(screen.getByRole('button', { name: 'Aumentar a letra' }));
    expect(document.documentElement.style.fontSize).toBe('112%');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Alto contraste' }));
    expect(document.documentElement).toHaveAttribute('data-contraste-alto');
    expect(JSON.parse(localStorage.getItem('elas4bank.acessibilidade') ?? '{}')).toMatchObject({ tamanho: 1, contraste: true });
  });

  it('restaura o padrão e fecha com Esc', async () => {
    render(<Acessibilidade />);
    await userEvent.click(screen.getByRole('button', { name: 'Acessibilidade' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Alto contraste' }));
    expect(document.documentElement).toHaveAttribute('data-contraste-alto');
    await userEvent.click(screen.getByRole('button', { name: 'Restaurar o padrão' }));
    expect(document.documentElement).not.toHaveAttribute('data-contraste-alto');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
