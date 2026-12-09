import { NavLink, Outlet } from 'react-router-dom';
import { useStatusApi } from '../hooks/useStatusApi';

const rotas = [
  { para: '/', nome: 'Início' },
  { para: '/clientes/novo', nome: 'Cadastrar cliente' },
  { para: '/contas/nova', nome: 'Abrir conta' },
  { para: '/operacoes', nome: 'Operações' },
  { para: '/extrato', nome: 'Saldo e extrato' },
  { para: '/eva', nome: 'Eva' },
];

const textoStatus = { verificando: 'Verificando API…', online: 'API online', offline: 'API fora do ar' };

export function Layout() {
  const status = useStatusApi();
  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <header className="topo">
        <div className="marca">
          <div className="marca__logo" aria-hidden="true">E4</div>
          <div>
            <p className="marca__nome">Elas4Bank</p>
            <p className="marca__slogan">Tecnologia que transforma, confiança que conecta</p>
          </div>
        </div>
        <p className={`status status--${status}`} role="status">
          <span className="status__bolinha" aria-hidden="true" />
          {textoStatus[status]}
        </p>
      </header>
      <nav className="abas" aria-label="Menu principal">
        {rotas.map((r) => (
          <NavLink key={r.para} to={r.para} end={r.para === '/'} className={({ isActive }) => `abas__item${isActive ? ' abas__item--ativo' : ''}`}>
            {r.nome}
          </NavLink>
        ))}
      </nav>
      <main id="conteudo" className="conteudo">
        <Outlet />
      </main>
      <footer className="rodape">Elas4Bank · Equipe 05 · ElasTech 4ª edição</footer>
    </>
  );
}
