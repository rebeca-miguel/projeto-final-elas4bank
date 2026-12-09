import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  IconApps,
  IconArrowsExchange,
  IconCalendarEvent,
  IconCash,
  IconCreditCard,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconList,
  IconLogout,
  IconReceipt,
  IconSettings,
  IconUserPlus,
  type Icon,
} from '@tabler/icons-react';
import '@fontsource-variable/manrope';
import { useAuth } from '../auth/AuthContext';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { useStatusApi } from '../hooks/useStatusApi';
import { nomeResumido, nomeTipoConta } from '../utils/formatacao';
import { EvaFlutuante } from './EvaFlutuante';

interface Item {
  para: string;
  nome: string;
  Icone: Icon;
  filhos?: { para: string; nome: string }[];
}

const menuCliente: Item[] = [
  { para: '/extrato', nome: 'Extrato', Icone: IconList },
  {
    para: '/transferencias',
    nome: 'Transferências',
    Icone: IconArrowsExchange,
    filhos: [
      { para: '/transferencias/pix', nome: 'Pix' },
      { para: '/transferencias/ted', nome: 'TED' },
    ],
  },
  { para: '/deposito', nome: 'Depositar', Icone: IconCash },
  {
    para: '/cartao',
    nome: 'Cartão',
    Icone: IconCreditCard,
    filhos: [
      { para: '/cartao', nome: 'Meu cartão' },
      { para: '/cartao/extrato', nome: 'Extrato do cartão' },
    ],
  },
  { para: '/lancamentos', nome: 'Lançamentos futuros', Icone: IconCalendarEvent },
  { para: '/pagamento', nome: 'Pagamento de conta', Icone: IconReceipt },
  { para: '/servicos', nome: 'Serviços', Icone: IconApps },
  { para: '/configuracao', nome: 'Configuração', Icone: IconSettings },
];

const menuAtendente: Item[] = [
  { para: '/contas', nome: 'Contas criadas', Icone: IconList },
  { para: '/clientes/novo', nome: 'Cadastrar cliente', Icone: IconUserPlus },
];

const textoStatus = { verificando: 'Verificando API…', online: 'API online', offline: 'API fora do ar' };

export function Layout() {
  const status = useStatusApi();
  const { sessao, sair } = useAuth();
  const [aberto, setAberto] = useState(false);
  const atendente = sessao?.papel === 'atendente';
  const menu = atendente ? menuAtendente : menuCliente;
  const { conta, contas, escolher } = useContaAtiva();
  const { pathname } = useLocation();

  // Em telas largas o menu começa recolhido (monograma E4B) e se abre no nome Elas4Bank logo depois do carregamento.
  useEffect(() => {
    if (!window.matchMedia?.('(min-width: 900px)').matches) return;
    const espera = setTimeout(() => setAberto(true), 700);
    return () => clearTimeout(espera);
  }, []);

  const dentro = (para: string) => pathname === para || pathname.startsWith(`${para}/`);

  return (
    <div className={`app${aberto ? ' app--aberto' : ''}`}>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <aside className="sb">
        <div className="mk" role="img" aria-label="Elas4Bank">
          <span className="wm" aria-hidden="true">
            <span className="e">E</span>
            <span className="x x1">las</span>
            <b>4</b>
            <span className="b">B</span>
            <span className="x x2">ank</span>
          </span>
          <div className="ln" />
        </div>

        {sessao && (
          <div className="sb__quem">
            <strong>{atendente ? 'Atendimento' : sessao.nome}</strong>
            {atendente ? (
              <span>{sessao.nome}</span>
            ) : conta ? (
              <>
                <span>{nomeTipoConta(conta.tipoConta)}</span>
                <span>Agência {conta.agencia ?? '0001'}</span>
                {contas.length > 1 ? (
                  <select aria-label="Conta em uso" value={conta.id} onChange={(e) => escolher(Number(e.target.value))}>
                    {contas.map((c) => (
                      <option key={c.id} value={c.id}>Conta {c.numeroConta}</option>
                    ))}
                  </select>
                ) : (
                  <span>Conta {conta.numeroConta}</span>
                )}
              </>
            ) : (
              <span>Sem conta</span>
            )}
          </div>
        )}

        <nav aria-label="Menu principal" className="sb__nav">
          {menu.map(({ para, nome, Icone, filhos }) => {
            const grupoAberto = Boolean(filhos) && dentro(para);
            return (
              <div key={para} className="sb__grupo">
                <NavLink
                  to={filhos ? (filhos[0]?.para ?? para) : para}
                  title={nome}
                  className={() => `it${(filhos ? grupoAberto : dentro(para)) ? ' it--ativo' : ''}`}
                >
                  <span className="ic" aria-hidden="true">
                    <Icone size={20} stroke={1.75} />
                  </span>
                  <span className="lab">{nome}</span>
                </NavLink>
                {grupoAberto &&
                  filhos?.map((f) => (
                    <NavLink key={f.para} to={f.para} end className={({ isActive }) => `it it--sub${isActive ? ' it--sub-ativo' : ''}`}>
                      <span className="lab">{f.nome}</span>
                    </NavLink>
                  ))}
              </div>
            );
          })}
        </nav>
        <button
          type="button"
          className="sb__alternar"
          aria-expanded={aberto}
          aria-label={aberto ? 'Recolher menu' : 'Expandir menu'}
          title={aberto ? 'Recolher menu' : 'Expandir menu'}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? <IconLayoutSidebarLeftCollapse size={20} stroke={1.75} /> : <IconLayoutSidebarLeftExpand size={20} stroke={1.75} />}
        </button>
      </aside>
      <div className="pagina">
        <header className="pagina__topo">
          <p className="slogan">Tecnologia que transforma, confiança que conecta</p>
          {sessao && (
            <p className="usuario">
              <span className="usuario__papel">{atendente ? 'Atendente' : 'Cliente'}</span>
              {!atendente && <span>{nomeResumido(sessao.nome)}</span>}
              <button type="button" className="usuario__sair" onClick={sair}>
                <IconLogout size={16} stroke={1.75} aria-hidden="true" /> Sair
              </button>
            </p>
          )}
          <p className={`status status--${status}`} role="status">
            <span className="status__bolinha" aria-hidden="true" />
            {textoStatus[status]}
          </p>
        </header>
        <main id="conteudo" className="conteudo">
          <Outlet />
        </main>
        <footer className="rodape">Elas4Bank · Equipe 05 · ElasTech 4ª edição</footer>
      </div>
      <EvaFlutuante />
    </div>
  );
}
