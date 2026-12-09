import { Link } from 'react-router-dom';

export function NaoEncontrada() {
  return (
    <section aria-labelledby="titulo-404">
      <h1 id="titulo-404">Página não encontrada</h1>
      <p>
        <Link to="/">Voltar para o início</Link>
      </p>
    </section>
  );
}
