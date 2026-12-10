import { useState } from 'react';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { SeletorIdioma } from '../i18n/SeletorIdioma';
import { tr } from '../i18n';
import { Acessibilidade } from './Acessibilidade';
import { aplicarTema, temaSalvo, type Tema } from './aparencia';

/** Idioma, modo escuro e Libras: ficam sempre à mão, ao lado do status da API e nas telas de login. */
export function BarraRecursos() {
  const [tema, setTema] = useState<Tema>(temaSalvo);

  const trocarTema = () => {
    const novo: Tema = tema === 'escuro' ? 'claro' : 'escuro';
    aplicarTema(novo);
    setTema(novo);
  };

  return (
    <div className="recursos" role="group" aria-label={tr('Idioma, tema e acessibilidade')}>
      <SeletorIdioma />
      <button type="button" className="recursos__botao" onClick={trocarTema} aria-pressed={tema === 'escuro'} title={tema === 'escuro' ? tr('Modo claro') : tr('Modo escuro')} aria-label={tema === 'escuro' ? tr('Modo claro') : tr('Modo escuro')}>
        {tema === 'escuro' ? <IconSun size={18} stroke={1.75} aria-hidden="true" /> : <IconMoon size={18} stroke={1.75} aria-hidden="true" />}
      </button>
      <Acessibilidade />
    </div>
  );
}
