import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { BarraRecursos } from '../components/BarraRecursos';
import { formatarMoeda } from '../utils/formatacao';
import { dicionario } from './dicionario';
import { definirIdioma, IdiomaProvider, Remontavel, tr } from './index';

afterEach(() => {
  definirIdioma('pt');
  document.documentElement.removeAttribute('data-tema');
  localStorage.clear();
});

describe('idiomas', () => {
  it('traduz para inglês e espanhol, troca {valores} e volta ao português', () => {
    definirIdioma('en');
    expect(tr('Saldo insuficiente.')).toBe('Insufficient balance.');
    expect(tr('Mínimo de {n} caracteres.', { n: 6 })).toBe('Minimum of 6 characters.');
    definirIdioma('es');
    expect(tr('Sair')).toBe('Salir');
    definirIdioma('pt');
    expect(tr('Sair')).toBe('Sair');
    expect(tr('Texto sem tradução')).toBe('Texto sem tradução');
  });

  it('o dinheiro segue o idioma', () => {
    definirIdioma('en');
    expect(formatarMoeda(1234.5)).toContain('1,234.50');
    definirIdioma('pt');
    expect(formatarMoeda(1234.5)).toContain('1.234,50');
  });

  it('todo texto usado com tr(\'…\') tem tradução em inglês e espanhol', () => {
    const faltando: string[] = [];
    const fontes = import.meta.glob(['../**/*.ts', '../**/*.tsx', '!../**/*.test.*', '!../i18n/dicionario.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    for (const texto of Object.values(fontes)) {
      for (const m of texto.matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) {
        const chave = (m[1] ?? '').replace(/\\'/g, "'");
        if (!dicionario[chave]) faltando.push(chave);
      }
    }
    expect(faltando).toEqual([]);
  });

  it('a barra troca o idioma e liga o modo escuro', async () => {
    render(
      <IdiomaProvider>
        <Remontavel>
          <BarraRecursos />
        </Remontavel>
      </IdiomaProvider>,
    );
    await userEvent.selectOptions(screen.getByRole('combobox'), 'en');
    expect(document.documentElement.lang).toBe('en-US');
    await userEvent.click(screen.getByRole('button', { name: 'Dark mode' }));
    expect(document.documentElement).toHaveAttribute('data-tema', 'escuro');
  });
});
