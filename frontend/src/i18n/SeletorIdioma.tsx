import { IconLanguage } from '@tabler/icons-react';
import { IDIOMAS, tr, useIdioma, type Idioma } from './index';

/** Troca entre Português (BR), English (US) e Español. */
export function SeletorIdioma({ className = '' }: { className?: string }) {
  const { idioma, mudar } = useIdioma();
  return (
    <label className={`idioma ${className}`.trim()}>
      <IconLanguage size={18} stroke={1.75} aria-hidden="true" />
      <span className="sr-only">{tr('Idioma')}</span>
      <select value={idioma} onChange={(e) => mudar(e.target.value as Idioma)} aria-label={tr('Idioma')}>
        {IDIOMAS.map((i) => (
          <option key={i.codigo} value={i.codigo}>{i.bandeira} {i.nome}</option>
        ))}
      </select>
    </label>
  );
}
