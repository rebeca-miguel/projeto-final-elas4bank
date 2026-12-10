import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { Cartao as CartaoDados } from '../api/types';
import { cartoesApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { CampoSelecao } from '../components/Campo';
import { useAcao } from '../hooks/useAcao';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { formatarMoeda } from '../utils/formatacao';
import { tr } from '../i18n';

const mascarar = (numero: string) => `•••• •••• •••• ${numero.replace(/\D/g, '').slice(-4)}`;
const validade = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(2, 4)}`;

/** Cartões da conta escolhida no menu, com bloqueio e desbloqueio. O número aparece mascarado e o CVV nunca é mostrado. */
export function Cartao() {
  const { conta } = useContaAtiva();
  const [cartoes, setCartoes] = useState<CartaoDados[] | null>(null);
  const carregar = useCallback((numero: string) => cartoesApi.daConta(numero), []);
  const alternar = useCallback((c: CartaoDados) => (c.bloqueado ? cartoesApi.desbloquear(c.id) : cartoesApi.bloquear(c.id)), []);
  const solicitar = useAcao(cartoesApi.emitir);
  const [tipoNovo, setTipoNovo] = useState<'CREDITO' | 'DEBITO'>('DEBITO');
  const [limite, setLimite] = useState('1000');
  const lista = useAcao(carregar);
  const troca = useAcao(alternar);

  const numero = conta?.numeroConta;
  useEffect(() => {
    if (!numero) return;
    setCartoes(null);
    void lista.executar(numero).then((r) => r && setCartoes(r));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numero]);

  const mudar = async (c: CartaoDados) => {
    const novo = await troca.executar(c);
    if (novo) setCartoes((atual) => atual?.map((x) => (x.id === novo.id ? novo : x)) ?? null);
  };

  const jaTem = (t: 'CREDITO' | 'DEBITO') => Boolean(cartoes?.some((c) => c.tipoCartao === t));
  const pedir = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!numero) return;
    const novo = await solicitar.executar({ numeroConta: numero, tipoCartao: tipoNovo, limite: tipoNovo === 'CREDITO' ? Number(limite) : 0 });
    if (novo) setCartoes((atual) => [...(atual ?? []), novo]);
  };

  return (
    <section aria-labelledby="titulo-cartao">
      <h1 id="titulo-cartao">{tr('Cartão')}</h1>
      {!conta && <p className="vazio">{tr('Você ainda não tem conta. Procure uma atendente.')}</p>}
      {lista.erro && <AlertaErro erro={lista.erro} />}
      {troca.erro && <AlertaErro erro={troca.erro} />}
      {cartoes && cartoes.length === 0 && <p className="vazio">{tr('Esta conta ainda não tem cartão. Solicite o seu abaixo.')}</p>}
      {cartoes && cartoes.length > 0 && (
        <ul className="cartoes">
          {cartoes.map((c) => (
            <li key={c.id} className={`cartao-visual${c.bloqueado ? ' cartao-visual--bloqueado' : ''}`}>
              <span className="cartao-visual__tipo">{c.tipoCartao === 'CREDITO' ? tr('Crédito') : tr('Débito')}{c.bloqueado ? ' · bloqueado' : ''}</span>
              <span className="cartao-visual__numero">{mascarar(c.numeroCartao)}</span>
              <span className="cartao-visual__info">{c.nomeTitular} · {tr('validade')} {validade(c.validade)}</span>
              {c.tipoCartao === 'CREDITO' && <span className="cartao-visual__info">{tr('Limite')} {formatarMoeda(c.limite)}</span>}
              <button type="button" className="botao botao--secundario" disabled={troca.carregando} onClick={() => void mudar(c)}>
                {c.bloqueado ? tr('Desbloquear cartão') : tr('Bloquear cartão')}
              </button>
            </li>
          ))}
        </ul>
      )}

      {conta && cartoes && (
        <>
          <h2>{tr('Solicitar cartão')}</h2>
          {jaTem('CREDITO') && jaTem('DEBITO') ? (
            <p className="vazio">{tr('Você já tem cartão de crédito e de débito nesta conta.')}</p>
          ) : (
            <form className="formulario" onSubmit={pedir} noValidate>
              <fieldset className="opcoes">
                <legend>{tr('Qual cartão você quer?')}</legend>
                <label className="opcoes__item">
                  <input type="radio" name="tipo-cartao" disabled={jaTem('DEBITO')} checked={tipoNovo === 'DEBITO'} onChange={() => setTipoNovo('DEBITO')} /> {tr('Débito')}
                </label>
                <label className="opcoes__item">
                  <input type="radio" name="tipo-cartao" disabled={jaTem('CREDITO')} checked={tipoNovo === 'CREDITO'} onChange={() => setTipoNovo('CREDITO')} /> {tr('Crédito')}
                </label>
              </fieldset>
              {tipoNovo === 'CREDITO' && (
                <CampoSelecao rotulo={tr('Limite desejado')} value={limite} onChange={(e) => setLimite(e.target.value)}>
                  {[500, 1000, 2000, 5000].map((v) => (
                    <option key={v} value={v}>{formatarMoeda(v)}</option>
                  ))}
                </CampoSelecao>
              )}
              <button className="botao" type="submit" disabled={solicitar.carregando || jaTem(tipoNovo)}>
                {solicitar.carregando ? tr('Solicitando…') : tr('Solicitar cartão')}
              </button>
            </form>
          )}
          {solicitar.erro && <AlertaErro erro={solicitar.erro} />}
          {solicitar.resultado && <Alerta tipo="sucesso" titulo={tr('Cartão emitido!')}><p>{tr('Ele já aparece acima, pronto para usar.')}</p></Alerta>}
        </>
      )}
    </section>
  );
}
