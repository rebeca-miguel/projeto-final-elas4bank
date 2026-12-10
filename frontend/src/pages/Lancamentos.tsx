import { LancamentosFuturos } from '../components/LancamentosFuturos';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { tr } from '../i18n';

export function Lancamentos() {
  const { conta } = useContaAtiva();
  return (
    <section aria-labelledby="titulo-lanc">
      <h1 id="titulo-lanc" className="sr-only">{tr('Lançamentos futuros')}</h1>
      {conta ? <LancamentosFuturos numeroConta={conta.numeroConta} completo /> : <p className="vazio">{tr('Você ainda não tem conta.')}</p>}
    </section>
  );
}
