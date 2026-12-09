import { useState, type FormEvent } from 'react';
import type { Conta, Transacao } from '../api/types';
import { contasApi, transacoesApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { CampoSelecao } from '../components/Campo';
import { useAcao } from '../hooks/useAcao';
import { useContasSalvas } from '../hooks/useContasSalvas';
import { formatarDataHora, formatarMoeda } from '../utils/formatacao';

interface Resultado {
  conta: Conta;
  transacoes: Transacao[];
}

const carregar = async (id: number): Promise<Resultado> => {
  const [conta, transacoes] = await Promise.all([contasApi.buscar(id), transacoesApi.extrato(id)]);
  return { conta, transacoes };
};

function descrever(t: Transacao, contaId: number) {
  const saida = t.contaOrigem?.id === contaId;
  const nome =
    t.tipo === 'TRANSFERENCIA' ? (saida ? 'Transferência enviada' : 'Transferência recebida') : t.tipo === 'SAQUE' ? 'Saque' : 'Depósito';
  const outra = saida ? t.contaDestino : t.contaOrigem;
  return { saida, nome, outra: outra?.numeroConta ?? '—' };
}

export function Extrato() {
  const { contas } = useContasSalvas();
  const [contaId, setContaId] = useState(contas[0] ? String(contas[0].id) : '');
  const { executar, carregando, erro, resultado } = useAcao(carregar);

  const enviar = (ev: FormEvent) => {
    ev.preventDefault();
    if (contaId) void executar(Number(contaId));
  };

  return (
    <section aria-labelledby="titulo-extrato">
      <h1 id="titulo-extrato">Saldo e extrato</h1>
      <form className="formulario formulario--linha" onSubmit={enviar} noValidate>
        <CampoSelecao rotulo="Conta" value={contaId} onChange={(e) => setContaId(e.target.value)} disabled={contas.length === 0}>
          {contas.length === 0 && <option value="">Nenhuma conta aberta nesta tela</option>}
          {contas.map((c) => (
            <option key={c.id} value={c.id}>
              {c.numeroConta} · {c.titular}
            </option>
          ))}
        </CampoSelecao>
        <button className="botao" type="submit" disabled={carregando || !contaId}>
          {carregando ? 'Consultando…' : 'Consultar'}
        </button>
      </form>

      {erro && <AlertaErro erro={erro} />}
      {resultado && (
        <>
          <Alerta tipo="info" titulo={`Conta ${resultado.conta.numeroConta} · ${resultado.conta.cliente?.nome ?? ''}`}>
            <p>Saldo atual</p>
            <p className="numero-grande">{formatarMoeda(resultado.conta.saldo)}</p>
            {resultado.conta.bloqueada && <p><strong>Esta conta está bloqueada.</strong></p>}
          </Alerta>
          <h2>Extrato</h2>
          {resultado.transacoes.length === 0 ? (
            <p className="vazio">Nenhuma movimentação ainda.</p>
          ) : (
            <div className="tabela-rolagem">
              <table className="tabela">
                <caption className="sr-only">Movimentações da conta {resultado.conta.numeroConta}</caption>
                <thead>
                  <tr>
                    <th scope="col">Data</th>
                    <th scope="col">Operação</th>
                    <th scope="col">Outra conta</th>
                    <th scope="col">Descrição</th>
                    <th scope="col" className="tabela__valor">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.transacoes.map((t) => {
                    const d = descrever(t, resultado.conta.id);
                    return (
                      <tr key={t.id}>
                        <td>{formatarDataHora(t.dataHora)}</td>
                        <td>{d.nome}</td>
                        <td>{d.outra}</td>
                        <td>{t.descricao ?? ''}</td>
                        <td className={`tabela__valor ${d.saida ? 'valor--saida' : 'valor--entrada'}`}>
                          {d.saida ? '− ' : '+ '}
                          {formatarMoeda(t.valor)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
