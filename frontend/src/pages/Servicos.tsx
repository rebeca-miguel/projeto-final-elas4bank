import { Link, useNavigate } from 'react-router-dom';
import { IconCreditCard, IconMessageChatbot, IconPrinter } from '@tabler/icons-react';
import { tr } from '../i18n';

const abrirEva = () => window.dispatchEvent(new Event('elas4bank:abrir-eva'));

export function Servicos() {
  const navegar = useNavigate();
  return (
    <section aria-labelledby="titulo-serv">
      <h1 id="titulo-serv">{tr('Serviços')}</h1>
      <ul className="servicos">
        <li>
          <button type="button" className="servico" onClick={() => navegar('/extrato?imprimir=1')}>
            <IconPrinter size={26} stroke={1.5} aria-hidden="true" />
            <strong>{tr('Imprimir extrato')}</strong>
            <small>{tr('Abre o seu extrato e já chama a impressão (ou salvar em PDF).')}</small>
          </button>
        </li>
        <li>
          <Link to="/cartao" className="servico">
            <IconCreditCard size={26} stroke={1.5} aria-hidden="true" />
            <strong>{tr('Bloquear cartão')}</strong>
            <small>{tr('Perdeu o cartão? Bloqueie e desbloqueie quando quiser.')}</small>
          </Link>
        </li>
        <li>
          <button type="button" className="servico" onClick={abrirEva}>
            <IconMessageChatbot size={26} stroke={1.5} aria-hidden="true" />
            <strong>{tr('Falar com a Eva')}</strong>
            <small>{tr('Tire dúvidas e aprenda a reconhecer golpes.')}</small>
          </button>
        </li>
      </ul>
    </section>
  );
}
