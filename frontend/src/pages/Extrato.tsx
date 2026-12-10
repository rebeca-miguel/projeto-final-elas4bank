import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IconPrinter } from '@tabler/icons-react';
import { ExtratoConta } from '../components/ExtratoConta';
import { LancamentosFuturos } from '../components/LancamentosFuturos';
import { useAuth } from '../auth/AuthContext';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { tr } from '../i18n';
import { formatarDataHora } from '../utils/formatacao';

/** Tela inicial da cliente: saldo, lançamentos futuros e extrato da conta escolhida no menu. Com ?imprimir=1 já abre a impressão. */
export function Extrato() {
  const { conta } = useContaAtiva();
  const { sessao } = useAuth();
  const [parametros, setParametros] = useSearchParams();
  const imprimir = parametros.get('imprimir') === '1';

  // Veio de Serviços › Imprimir extrato: espera o extrato aparecer e abre a janela de impressão.
  const aoCarregar = useCallback(() => {
    if (!imprimir) return;
    setParametros({}, { replace: true });
    setTimeout(() => window.print(), 400);
  }, [imprimir, setParametros]);

  return (
    <section aria-labelledby="titulo-extrato">
      <h1 id="titulo-extrato" className="sr-only">{tr('Extrato')}</h1>
      {conta ? (
        <>
          <div className="so-impressao">
            <h1>Elas4Bank · {tr('Extrato')}</h1>
            <p>
              {sessao?.nome} · {tr('Agência')} {conta.agencia ?? '0001'} · {tr('Conta')} {conta.numeroConta} · {formatarDataHora(new Date().toISOString())}
            </p>
          </div>
          <div className="extrato__acoes">
            <button type="button" className="botao botao--secundario" onClick={() => window.print()}>
              <IconPrinter size={16} stroke={1.75} aria-hidden="true" /> {tr('Imprimir extrato')}
            </button>
          </div>
          <ExtratoConta contaId={conta.id} visao="cliente" aoCarregar={aoCarregar} entre={<LancamentosFuturos numeroConta={conta.numeroConta} />} />
        </>
      ) : (
        <p className="vazio">{tr('Você ainda não tem conta. Procure uma atendente.')}</p>
      )}
    </section>
  );
}
