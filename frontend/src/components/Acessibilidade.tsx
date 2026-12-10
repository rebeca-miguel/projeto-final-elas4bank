import { useEffect, useState } from 'react';
import { IconAccessible, IconX } from '@tabler/icons-react';
import { tr, useIdioma } from '../i18n';

interface Preferencias {
  tamanho: number; // 0 = normal, 1, 2, 3
  contraste: boolean;
  semAnimacao: boolean;
  libras: boolean;
}

const CHAVE = 'elas4bank.acessibilidade';
const padrao: Preferencias = { tamanho: 0, contraste: false, semAnimacao: false, libras: false };
const TAMANHOS = ['100%', '112%', '125%', '150%'];
const NOMES_TAMANHO = ['normal', 'grande', 'maior', 'máximo'];

function ler(): Preferencias {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE) ?? '{}');
    return { ...padrao, ...p, semAnimacao: false, libras: false, tamanho: Math.min(3, Math.max(0, Number(p?.tamanho) || 0)) };
  } catch {
    return padrao;
  }
}

/** Aplica as preferências na página inteira (tamanho da letra, contraste e animações). */
export function aplicarAcessibilidade(p: Preferencias = ler()) {
  const raiz = document.documentElement;
  raiz.style.fontSize = TAMANHOS[p.tamanho] ?? '100%';
  raiz.toggleAttribute('data-contraste-alto', p.contraste);
  raiz.toggleAttribute('data-sem-animacao', p.semAnimacao);
}

export function Acessibilidade() {
  useIdioma(); // refaz os textos quando o idioma muda
  const [aberto, setAberto] = useState(false);
  const [p, setP] = useState<Preferencias>(ler);

  useEffect(() => {
    aplicarAcessibilidade(p);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(p));
    } catch {
      /* sem armazenamento: vale só nesta visita */
    }
  }, [p]);


  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    window.addEventListener('keydown', fechar);
    return () => window.removeEventListener('keydown', fechar);
  }, [aberto]);

  const mudar = (parte: Partial<Preferencias>) => setP((atual) => ({ ...atual, ...parte }));

  return (
    <div className="acess">
      <button type="button" className="acess__botao" aria-expanded={aberto} aria-controls="painel-acess" onClick={() => setAberto((a) => !a)}>
        <IconAccessible size={24} stroke={1.75} aria-hidden="true" />
        <span className="sr-only">{tr('Acessibilidade')}</span>
      </button>
      {aberto && (
        <div id="painel-acess" className="acess__painel" role="dialog" aria-label={tr('Opções de acessibilidade')}>
          <div className="acess__topo">
            <strong>{tr('Acessibilidade')}</strong>
            <button type="button" className="acess__fechar" onClick={() => setAberto(false)} aria-label={tr('Fechar opções de acessibilidade')}>
              <IconX size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="acess__linha">
            <span id="rotulo-tamanho">{tr('Tamanho da letra')}</span>
            <div role="group" aria-labelledby="rotulo-tamanho" className="acess__tamanho">
              <button type="button" onClick={() => mudar({ tamanho: Math.max(0, p.tamanho - 1) })} disabled={p.tamanho === 0} aria-label={tr('Diminuir a letra')}>A−</button>
              <span aria-live="polite">{tr(NOMES_TAMANHO[p.tamanho] ?? 'normal')}</span>
              <button type="button" onClick={() => mudar({ tamanho: Math.min(3, p.tamanho + 1) })} disabled={p.tamanho === 3} aria-label={tr('Aumentar a letra')}>A+</button>
            </div>
          </div>

          <label className="acess__opcao">
            <input type="checkbox" checked={p.contraste} onChange={(e) => mudar({ contraste: e.target.checked })} /> {tr('Alto contraste')}
          </label>
          <button type="button" className="botao botao--secundario" onClick={() => setP(padrao)}>{tr('Restaurar o padrão')}</button>
        </div>
      )}
    </div>
  );
}
