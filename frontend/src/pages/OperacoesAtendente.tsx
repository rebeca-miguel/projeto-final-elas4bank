import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import type { Transacao } from '../api/types';
import { contasApi, transacoesApi } from '../api/servicos';
import { useAuth } from '../auth/AuthContext';
import { Alerta, AlertaErro } from '../components/Alerta';
import { useAcao } from '../hooks/useAcao';
import { listaNegra, totalDenuncias } from '../hooks/listaNegra';
import { novoId } from '../hooks/listaLocal';
import { operacoes, rotuloModalidade, type CanalAprovacao } from '../hooks/operacoes';
import { registrarGolpe } from '../utils/golpes';
import { formatarDataHora, formatarMoeda } from '../utils/formatacao';
import { montarLinhas, porStatus, type LinhaOperacao } from '../utils/operacoesLinhas';
import { tr } from '../i18n';

const carregarTudo = async (): Promise<Transacao[]> => {
  const contas = await contasApi.listar();
  const extratos = await Promise.all(contas.map((c) => transacoesApi.extrato(c.id).catch(() => [] as Transacao[])));
  return extratos.flat();
};

function Selo({ linha }: { linha: LinhaOperacao }) {
  if (!linha.denunciado) return null;
  return <span className="selo selo--perigo">{tr('Destino na lista negra ({n} denúncias)', { n: totalDenuncias(linha.denunciado) })}</span>;
}

function Painel({ id, titulo, ajuda, tom, linhas, acoes }: {
  id: string; titulo: string; ajuda: string; tom: 'ok' | 'alerta' | 'perigo'; linhas: LinhaOperacao[];
  acoes?: (l: LinhaOperacao) => React.ReactNode;
}) {
  return (
    <section className={`painel-op painel-op--${tom}`} aria-labelledby={id} data-testid={`painel-${tom}`}>
      <h2 id={id}>{titulo} <span className="painel-op__contagem">{linhas.length}</span></h2>
      <p className="ajuda">{ajuda}</p>
      {linhas.length === 0 ? <p className="vazio">{tr('Nenhuma operação aqui.')}</p> : (
        <div className="tabela-rolagem">
          <table className="tabela">
            <caption className="sr-only">{titulo}</caption>
            <thead>
              <tr>
                <th scope="col">{tr('Data')}</th>
                <th scope="col">{tr('Operação')}</th>
                <th scope="col">{tr('De')}</th>
                <th scope="col">{tr('Para')}</th>
                <th scope="col" className="tabela__valor">{tr('Valor')}</th>
                <th scope="col">{tr('Detalhes')}</th>
                {acoes && <th scope="col">{tr('Ações')}</th>}
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.chave}>
                  <td>{formatarDataHora(l.dataHora)}</td>
                  <td>{rotuloModalidade(l.modalidade, l.tipo === 'TRANSFERENCIA' ? tr('Transferência') : l.tipo === 'DEPOSITO' ? tr('Depósito') : tr('Saque'))}</td>
                  <td>{l.contaOrigem}{l.nomeOrigem ? <><br /><small>{l.nomeOrigem}</small></> : null}</td>
                  <td>{l.contaDestino}{l.nomeDestino ? <><br /><small>{l.nomeDestino}</small></> : null}</td>
                  <td className="tabela__valor">{formatarMoeda(l.valor)}</td>
                  <td>
                    <Selo linha={l} />
                    {l.motivo && <small className="detalhe-op">{tr(l.motivo)}</small>}
                    {l.aprovadaPor && <small className="detalhe-op">{tr('Aprovada por {n} ({c})', { n: l.aprovadaPor, c: l.canal === 'TELEFONE' ? tr('por telefone') : tr('presencialmente') })}</small>}
                  </td>
                  {acoes && <td className="acoes-op">{acoes(l)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Formulário de aprovação: a atendente confirma identidade e autorização e escolhe o canal. */
function Aprovacao({ linha, aoFechar, aoAprovar }: { linha: LinhaOperacao; aoFechar: () => void; aoAprovar: () => void }) {
  const { sessao } = useAuth();
  const [canal, setCanal] = useState<CanalAprovacao>('PRESENCIAL');
  const [identidade, setIdentidade] = useState(false);
  const [autorizou, setAutorizou] = useState(false);
  const [ciente, setCiente] = useState(false);
  const [obs, setObs] = useState('');
  const { executar, carregando, erro } = useAcao(transacoesApi.processar);
  const exigeCiencia = Boolean(linha.denunciado);
  const pronto = identidade && autorizou && (!exigeCiencia || ciente);
  const registro = linha.registro;

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!pronto || !registro?.payload) return;
    const ok = await executar({ ...registro.payload, aprovadaPeloAtendente: true, canalAprovacao: canal });
    if (!ok) return;
    operacoes.remover(registro.id);
    operacoes.adicionar({
      ...registro, id: novoId(), apiId: ok.id, payload: undefined, status: 'APROVADA',
      aprovadaPor: sessao?.nome ?? tr('Atendente'), canal, observacao: obs.trim() || undefined,
    });
    aoAprovar();
  };

  return (
    <form className="aprovacao" onSubmit={enviar} aria-label={tr('Aprovar operação')}>
      <h3>{tr('Aprovar operação de {v} para a conta {c}', { v: formatarMoeda(linha.valor), c: linha.contaDestino })}</h3>
      {linha.denunciado && (
        <Alerta tipo="antifraude" titulo={tr('Atenção: este destino tem histórico de denúncias de golpe')}>
          <p>{tr('Antes de aprovar, converse com a cliente e confirme que ela sabe para quem está enviando.')}</p>
        </Alerta>
      )}
      <fieldset className="aprovacao__canal">
        <legend>{tr('Como a cliente confirmou?')}</legend>
        <label><input type="radio" name="canal" checked={canal === 'PRESENCIAL'} onChange={() => setCanal('PRESENCIAL')} /> {tr('Presencialmente')}</label>
        <label><input type="radio" name="canal" checked={canal === 'TELEFONE'} onChange={() => setCanal('TELEFONE')} /> {tr('Por telefone')}</label>
      </fieldset>
      <label className="aprovacao__check"><input type="checkbox" checked={identidade} onChange={(e) => setIdentidade(e.target.checked)} /> {tr('Confirmei a identidade da cliente')}</label>
      <label className="aprovacao__check"><input type="checkbox" checked={autorizou} onChange={(e) => setAutorizou(e.target.checked)} /> {tr('A cliente autorizou esta operação')}</label>
      {exigeCiencia && <label className="aprovacao__check"><input type="checkbox" checked={ciente} onChange={(e) => setCiente(e.target.checked)} /> {tr('Estou ciente do histórico de denúncias deste destino')}</label>}
      <div className="campo">
        <label htmlFor="obs-aprovacao">{tr('Observação (opcional)')}</label>
        <input id="obs-aprovacao" value={obs} onChange={(e) => setObs(e.target.value)} maxLength={160} />
      </div>
      {erro && <AlertaErro erro={erro} />}
      {erro?.bloqueadoPeloAntifraude && <p className="ajuda">{tr('O back-end ainda barrou a operação: ele precisa aceitar o campo de liberação da atendente (veja o LEIA-ME).')}</p>}
      <div className="aprovacao__botoes">
        <button className="botao" type="submit" disabled={!pronto || carregando}>{carregando ? tr('Processando…') : tr('Aprovar operação')}</button>
        <button className="botao botao--secundario" type="button" onClick={aoFechar}>{tr('Cancelar')}</button>
      </div>
    </form>
  );
}

/** Tela da atendente: todas as operações, separadas em Aprovadas, Suspeitas e Golpes. */
export function OperacoesAtendente() {
  const { executar, carregando, erro, resultado } = useAcao(carregarTudo);
  const locais = operacoes.usar();
  const lista = listaNegra.usar();
  const [aprovando, setAprovando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const recarregar = useCallback(() => { void executar(); }, [executar]);
  useEffect(() => { recarregar(); }, [recarregar]);

  const linhas = useMemo(() => montarLinhas(resultado ?? [], locais, lista), [resultado, locais, lista]);
  const aprovadas = porStatus(linhas, 'APROVADA');
  const suspeitas = porStatus(linhas, 'SUSPEITA');
  const golpes = porStatus(linhas, 'GOLPE');
  const comHistorico = suspeitas.filter((l) => l.denunciado);

  const marcarGolpe = (l: LinhaOperacao) => {
    registrarGolpe({
      id: l.registro?.id ?? novoId(), apiId: l.apiId, dataHora: l.dataHora, contaOrigem: l.contaOrigem, nomeOrigem: l.nomeOrigem,
      contaDestino: l.contaDestino, nomeDestino: l.nomeDestino, cpfDestino: l.cpfDestino, valor: l.valor, modalidade: l.modalidade, descricao: l.descricao,
    }, 'ATENDENTE', 'Marcado como golpe pela atendente');
    setAprovando(null);
    setAviso(tr('Operação marcada como golpe. O destino entrou na lista negra.'));
  };
  const podeMarcar = (l: LinhaOperacao) => l.tipo === 'TRANSFERENCIA' && l.contaDestino !== '—';
  const emAprovacao = linhas.find((l) => l.chave === aprovando);

  return (
    <section aria-labelledby="titulo-ops">
      <h1 id="titulo-ops">{tr('Operações')}</h1>
      <p className="ajuda">{tr('Todas as operações num só lugar: o que está certo, o que pede atenção e o que foi golpe.')}</p>
      {erro && <AlertaErro erro={erro} />}
      {carregando && !resultado && <p className="vazio">{tr('Carregando…')}</p>}
      {comHistorico.length > 0 && (
        <Alerta tipo="antifraude" titulo={tr('Atenção: {n} operação(ões) para destino com histórico de golpe', { n: comHistorico.length })}>
          <p>{tr('Veja as operações suspeitas abaixo. Confirme com a cliente antes de aprovar.')}</p>
        </Alerta>
      )}
      {aviso && <Alerta tipo="info" titulo={aviso} />}

      <div className="paineis-op">
        <Painel
          id="op-susp" tom="alerta" titulo={tr('Suspeitas')} linhas={suspeitas}
          ajuda={tr('Têm indício de fraude e ainda não saíram da conta. Só a atendente pode liberar.')}
          acoes={(l) => (
            <>
              {l.registro?.payload && <button className="botao botao--secundario" type="button" onClick={() => { setAprovando(l.chave); setAviso(null); }}>{tr('Aprovar')}</button>}
              {podeMarcar(l) && <button className="botao botao--secundario" type="button" onClick={() => marcarGolpe(l)}>{tr('É golpe')}</button>}
            </>
          )}
        />
        {emAprovacao && <Aprovacao linha={emAprovacao} aoFechar={() => setAprovando(null)} aoAprovar={() => { setAprovando(null); setAviso(tr('Operação aprovada e enviada.')); recarregar(); }} />}
        <Painel
          id="op-golpe" tom="perigo" titulo={tr('Golpes')} linhas={golpes}
          ajuda={tr('Confirmadas como fraude. Os destinos delas ficam na lista negra.')}
        />
        <Painel
          id="op-ok" tom="ok" titulo={tr('Aprovadas')} linhas={aprovadas}
          ajuda={tr('Operações legítimas.')}
          acoes={(l) => podeMarcar(l) ? <button className="botao botao--secundario" type="button" onClick={() => marcarGolpe(l)}>{tr('É golpe')}</button> : null}
        />
      </div>
    </section>
  );
}

