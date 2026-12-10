import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  IconApps,
  IconArrowsExchange,
  IconCash,
  IconCreditCard,
  IconShieldLock,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconHome,
  IconList,
  IconAlertTriangle,
  IconBan,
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
import { nomeTipoConta } from '../utils/formatacao';
import { BarraRecursos } from './BarraRecursos';
import { EvaFlutuante } from './EvaFlutuante';
import { tr } from '../i18n';

interface Item {
  para: string;
  nome: string;
  Icone: Icon;
  filhos?: { para: string; nome: string }[];
}

const menuCliente: Item[] = [
  { para: '/inicio', nome: 'Início', Icone: IconHome },
  {
    para: '/extrato',
    nome: 'Extrato',
    Icone: IconList,
    filhos: [
      { para: '/extrato', nome: 'Extrato' },
      { para: '/lancamentos', nome: 'Lançamentos futuros' },
    ],
  },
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
  { para: '/pagamento', nome: 'Pagamento de conta', Icone: IconReceipt },
  { para: '/servicos', nome: 'Serviços', Icone: IconApps },
  {
    para: '/seguranca',
    nome: 'Segurança',
    Icone: IconShieldLock,
    filhos: [
      { para: '/dicas-de-seguranca', nome: 'Dicas de segurança' },
      { para: '/celular-seguro', nome: 'Celular seguro' },
    ],
  },
  { para: '/configuracao', nome: 'Configuração', Icone: IconSettings },
];

const menuAtendente: Item[] = [
  { para: '/operacoes', nome: 'Operações', Icone: IconAlertTriangle },
  { para: '/lista-negra', nome: 'Lista negra', Icone: IconBan },
  { para: '/contas', nome: 'Contas criadas', Icone: IconList },
  { para: '/clientes/novo', nome: 'Cadastrar cliente', Icone: IconUserPlus },
];

const textoStatus = { verificando: 'Verificando API…', online: 'API online', offline: 'API fora do ar' } as const;

let menuJaAbriu = false; // ao trocar de idioma a tela é refeita; o menu não precisa recolher de novo

export function Layout() {
  const status = useStatusApi();
  const { sessao, sair } = useAuth();
  const [aberto, setAberto] = useState(menuJaAbriu);
  const atendente = sessao?.papel === 'atendente';
  const menu = atendente ? menuAtendente : menuCliente;
  const { conta, contas, escolher } = useContaAtiva();
  const { pathname } = useLocation();

  // Em telas largas o menu começa recolhido (monograma E4B) e se abre no nome Elas4Bank logo depois do carregamento.
  useEffect(() => {
    if (menuJaAbriu || !window.matchMedia?.('(min-width: 900px)').matches) return;
    const espera = setTimeout(() => { menuJaAbriu = true; setAberto(true); }, 700);
    return () => clearTimeout(espera);
  }, []);

  const dentro = (para: string) => pathname === para || pathname.startsWith(`${para}/`);

  return (
    <div className={`app${aberto ? ' app--aberto' : ''}`}>
      <a className="pular" href="#conteudo">{tr('Pular para o conteúdo')}</a>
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
            <strong>{atendente ? tr('Atendimento') : sessao.nome}</strong>
            {atendente ? (
              <span>{tr(sessao.nome)}</span>
            ) : conta ? (
              <>
                <span>{nomeTipoConta(conta.tipoConta)}</span>
                <span>{tr('Agência')} {conta.agencia ?? '0001'}</span>
                {contas.length > 1 ? (
                  <select aria-label={tr('Conta em uso')} value={conta.id} onChange={(e) => escolher(Number(e.target.value))}>
                    {contas.map((c) => (
                      <option key={c.id} value={c.id}>{tr('Conta')} {c.numeroConta}</option>
                    ))}
                  </select>
                ) : (
                  <span>{tr('Conta')} {conta.numeroConta}</span>
                )}
              </>
            ) : (
              <span>{tr('Sem conta')}</span>
            )}
          </div>
        )}

        <nav aria-label={tr('Menu principal')} className="sb__nav">
          {menu.map(({ para, nome, Icone, filhos }) => {
            const grupoAberto = Boolean(filhos) && (dentro(para) || Boolean(filhos?.some((f) => dentro(f.para))));
            return (
              <div key={para} className="sb__grupo">
                <NavLink
                  to={filhos ? (filhos[0]?.para ?? para) : para}
                  title={tr(nome)}
                  className={() => `it${(filhos ? grupoAberto : dentro(para)) ? ' it--ativo' : ''}`}
                >
                  <span className="ic" aria-hidden="true">
                    <Icone size={20} stroke={1.75} />
                  </span>
                  <span className="lab">{tr(nome)}</span>
                </NavLink>
                {grupoAberto &&
                  filhos?.map((f) => (
                    <NavLink key={f.para} to={f.para} end className={({ isActive }) => `it it--sub${isActive ? ' it--sub-ativo' : ''}`}>
                      <span className="lab">{tr(f.nome)}</span>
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
          aria-label={aberto ? tr('Recolher menu') : tr('Expandir menu')}
          title={aberto ? tr('Recolher menu') : tr('Expandir menu')}
          onClick={() => setAberto((v) => !v)}
        >
          {aberto ? <IconLayoutSidebarLeftCollapse size={20} stroke={1.75} /> : <IconLayoutSidebarLeftExpand size={20} stroke={1.75} />}
        </button>
      </aside>
      <div className="pagina">
        <header className="pagina__topo">
          <div className="topo__direita">
            <BarraRecursos />
            <p className={`status status--${status}`} role="status">
              <span className="status__bolinha" aria-hidden="true" />
              {tr(textoStatus[status])}
            </p>
            {sessao && (
              <p className="usuario">
                {atendente && <span className="usuario__papel">{tr('Atendente')}</span>}
                <button type="button" className="usuario__sair" onClick={sair}>
                  <IconLogout size={16} stroke={1.75} aria-hidden="true" /> {tr('Sair')}
                </button>
              </p>
            )}
          </div>
        </header>
        <main id="conteudo" className="conteudo">
          <Outlet />
        </main>
        <footer className="rodape">
          <p>{tr('Elas4Bank · Equipe 05 · ElasTech 4ª edição')}</p>
          <p className="rodape__slogan">{tr('Tecnologia que transforma, confiança que conecta')}</p>
        </footer>
      </div>
      <EvaFlutuante />
    </div>
  );
}
