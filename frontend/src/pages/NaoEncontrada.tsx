import { Link } from 'react-router-dom';
import { tr } from '../i18n';

export function NaoEncontrada() {
  return (
    <section aria-labelledby="titulo-404">
      <h1 id="titulo-404">{tr('Página não encontrada')}</h1>
      <p>
        <Link to="/">{tr('Voltar para o início')}</Link>
      </p>
    </section>
  );
}
