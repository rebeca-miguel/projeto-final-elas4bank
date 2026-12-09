import { ExtratoConta } from '../components/ExtratoConta';
import { LancamentosFuturos } from '../components/LancamentosFuturos';
import { useContaAtiva } from '../hooks/useContaAtiva';

/** Tela inicial da cliente: saldo, lançamentos futuros e extrato da conta escolhida no menu. */
export function Extrato() {
  const { conta } = useContaAtiva();
  return (
    <section aria-labelledby="titulo-extrato">
      <h1 id="titulo-extrato" className="sr-only">Extrato</h1>
      {conta ? (
        <ExtratoConta contaId={conta.id} visao="cliente" entre={<LancamentosFuturos numeroConta={conta.numeroConta} />} />
      ) : (
        <p className="vazio">Você ainda não tem conta. Procure uma atendente.</p>
      )}
    </section>
  );
}
