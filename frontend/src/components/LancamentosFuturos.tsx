import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { transacoesApi } from '../api/servicos';
import { useAcao } from '../hooks/useAcao';
import { lancamentos, type Lancamento } from '../hooks/lancamentos';
import { formatarData, formatarMoeda } from '../utils/formatacao';
import { comMarca } from '../utils/modalidade';
import { AlertaErro } from './Alerta';
import { tr } from '../i18n';

/** Lançamentos futuros da conta: TED agendada e contas a pagar. `completo` mostra os botões de pagar e cancelar. */
export function LancamentosFuturos({ numeroConta, completo = false }: { numeroConta: string; completo?: boolean }) {
  const lista = lancamentos.usar().filter((l) => l.conta === numeroConta).sort((a, b) => a.data.localeCompare(b.data));
  const pagar = useCallback(
    (l: Lancamento) =>
      transacoesApi.processar(
        l.tipo === 'TED'
          ? { tipo: 'TRANSFERENCIA', valor: l.valor, descricao: comMarca('TED', l.descricao), contaOrigem: l.conta, contaDestino: l.destino }
          : { tipo: 'SAQUE', valor: l.valor, descricao: comMarca('CONTA', l.descricao), contaOrigem: l.conta, contaDestino: null },
      ),
    [],
  );
  const { executar, carregando, erro } = useAcao(pagar);

  const pagarAgora = async (l: Lancamento) => {
    if (await executar(l)) lancamentos.remover(l.id);
  };
  const total = lista.reduce((soma, l) => soma + l.valor, 0);

  return (
    <div className="futuros">
      <div className="secao-cabecalho">
        <h2>{tr('Lançamentos futuros')}</h2>
        {!completo && lista.length > 0 && <Link to="/lancamentos">{tr('Ver todos')}</Link>}
      </div>
      {erro && <AlertaErro erro={erro} />}
      {lista.length === 0 ? (
        <p className="vazio">{tr('Nenhum lançamento futuro. Agende uma TED ou um pagamento de conta.')}</p>
      ) : (
        <>
          <ul className="futuros__lista">
            {lista.map((l) => (
              <li key={l.id}>
                <div>
                  <strong>{l.descricao}</strong>
                  <small>{l.tipo === 'TED' ? tr('TED para a conta {n}', { n: l.destino }) : tr('Pagamento de conta')} · {formatarData(l.data)}</small>
                </div>
                <span className="valor--saida">− {formatarMoeda(l.valor)}</span>
                {completo && (
                  <span className="futuros__acoes">
                    <button type="button" className="botao botao--secundario" disabled={carregando} onClick={() => void pagarAgora(l)}>{tr('Pagar agora')}</button>
                    <button type="button" className="botao botao--secundario" onClick={() => lancamentos.remover(l.id)}>{tr('Cancelar')}</button>
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className="ajuda">{tr('Total agendado:')} {formatarMoeda(total)}</p>
        </>
      )}
    </div>
  );
}
