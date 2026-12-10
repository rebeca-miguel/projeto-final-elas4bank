import type { ReactNode } from 'react';
import type { Transacao } from '../api/types';
import { tr } from '../i18n';
import { formatarDataHora, formatarMoeda } from '../utils/formatacao';
import { lerMarca } from '../utils/modalidade';

function descrever(t: Transacao, contaId: number) {
  const saida = t.contaOrigem?.id === contaId;
  const { marca, texto } = lerMarca(t.descricao);
  let nome = t.tipo === 'SAQUE' ? tr('Saque') : t.tipo === 'DEPOSITO' ? tr('Depósito') : saida ? tr('Transferência enviada') : tr('Transferência recebida');
  if (t.tipo === 'TRANSFERENCIA' && marca === 'PIX') nome = saida ? tr('Pix enviado') : tr('Pix recebido');
  if (t.tipo === 'TRANSFERENCIA' && marca === 'TED') nome = saida ? tr('TED enviada') : tr('TED recebida');
  if (t.tipo === 'SAQUE' && marca === 'CONTA') nome = tr('Pagamento de conta');
  const outra = saida ? t.contaDestino : t.contaOrigem;
  return { saida, nome, texto, outra: outra?.numeroConta ?? '—' };
}


/** Tabela de movimentações de uma conta (usada no Extrato e no Início). */
export function TabelaMovimentacoes({ transacoes, contaId, numeroConta, acao }: { transacoes: Transacao[]; contaId: number; numeroConta: string; acao?: (t: Transacao, saida: boolean) => ReactNode }) {
  return (
        <div className="tabela-rolagem">
          <table className="tabela">
            <caption className="sr-only">{tr('Movimentações da conta {n}', { n: numeroConta })}</caption>
            <thead>
              <tr>
                <th scope="col">{tr('Data')}</th>
                <th scope="col">{tr('Operação')}</th>
                <th scope="col">{tr('Outra conta')}</th>
                <th scope="col">{tr('Descrição')}</th>
                <th scope="col" className="tabela__valor">{tr('Valor')}</th>
                {acao && <th scope="col" className="nao-imprimir">{tr('Ações')}</th>}
              </tr>
            </thead>
            <tbody>
              {transacoes.map((t) => {
                const d = descrever(t, contaId);
                return (
                  <tr key={t.id}>
                    <td>{formatarDataHora(t.dataHora)}</td>
                    <td>{d.nome}</td>
                    <td>{d.outra}</td>
                    <td>{d.texto}</td>
                    <td className={`tabela__valor ${d.saida ? 'valor--saida' : 'valor--entrada'}`}>
                      {d.saida ? '− ' : '+ '}
                      {formatarMoeda(t.valor)}
                    </td>
                    {acao && <td className="nao-imprimir">{acao(t, d.saida)}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
  );
}
