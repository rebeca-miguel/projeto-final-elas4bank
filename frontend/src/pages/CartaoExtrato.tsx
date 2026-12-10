import { useEffect, useState, type FormEvent } from 'react';
import type { Cartao as CartaoDados } from '../api/types';
import { cartoesApi } from '../api/servicos';
import { Campo } from '../components/Campo';
import { comprasCartao } from '../hooks/lancamentos';
import { novoId } from '../hooks/listaLocal';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { formatarDataHora, formatarMoeda, lerValorMonetario } from '../utils/formatacao';
import { validarValor } from '../utils/validacao';
import { tr } from '../i18n';

/**
 * Extrato do cartão: limite, usado, disponível e compras.
 * O back-end ainda não registra compras no cartão; elas são simuladas aqui e ficam só neste navegador.
 */
export function CartaoExtrato() {
  const { conta } = useContaAtiva();
  const [cartao, setCartao] = useState<CartaoDados | null | undefined>(undefined);
  const [estabelecimento, setEstabelecimento] = useState('');
  const [valor, setValor] = useState('');
  const [erro, setErro] = useState<string>();
  const compras = comprasCartao.usar().filter((c) => c.conta === conta?.numeroConta).sort((a, b) => b.data.localeCompare(a.data));
  const numero = conta?.numeroConta;

  useEffect(() => {
    if (!numero) return;
    cartoesApi.daConta(numero).then((l) => setCartao(l.find((c) => c.tipoCartao === 'CREDITO') ?? l[0] ?? null)).catch(() => setCartao(null));
  }, [numero]);

  const usado = compras.reduce((soma, c) => soma + c.valor, 0);
  const disponivel = (cartao?.limite ?? 0) - usado;

  const comprar = (ev: FormEvent) => {
    ev.preventDefault();
    const problema = estabelecimento.trim().length < 2 ? tr('Informe o estabelecimento.') : validarValor(valor);
    const v = lerValorMonetario(valor);
    if (problema) return setErro(problema);
    if (cartao?.bloqueado) return setErro(tr('O cartão está bloqueado.'));
    if (v !== null && v > disponivel) return setErro(tr('Compra acima do limite disponível.'));
    comprasCartao.adicionar({ id: novoId(), conta: numero as string, estabelecimento: estabelecimento.trim(), valor: v as number, data: new Date().toISOString() });
    setEstabelecimento('');
    setValor('');
    setErro(undefined);
  };

  return (
    <section aria-labelledby="titulo-ext-cartao">
      <h1 id="titulo-ext-cartao">{tr('Extrato do cartão')}</h1>
      {cartao === null && <p className="vazio">{tr('Esta conta ainda não tem cartão. Solicite o seu em Cartão › Meu cartão.')}</p>}
      {cartao && (
        <>
          <dl className="dados-conta">
            <div><dt>{tr('Cartão')}</dt><dd>{cartao.tipoCartao === 'CREDITO' ? tr('Crédito') : tr('Débito')} {tr('final')} {cartao.numeroCartao.slice(-4)}</dd></div>
            <div><dt>{tr('Limite')}</dt><dd>{formatarMoeda(cartao.limite)}</dd></div>
            <div><dt>{tr('Usado')}</dt><dd>{formatarMoeda(usado)}</dd></div>
            <div className="dados-conta__saldo"><dt>{tr('Disponível')}</dt><dd>{formatarMoeda(disponivel)}</dd></div>
          </dl>
          <h2>{tr('Compras')}</h2>
          {compras.length === 0 ? (
            <p className="vazio">{tr('Nenhuma compra no cartão ainda.')}</p>
          ) : (
            <div className="tabela-rolagem">
              <table className="tabela">
                <caption className="sr-only">{tr('Compras no cartão')}</caption>
                <thead><tr><th scope="col">{tr('Data')}</th><th scope="col">{tr('Estabelecimento')}</th><th scope="col" className="tabela__valor">{tr('Valor')}</th></tr></thead>
                <tbody>
                  {compras.map((c) => (
                    <tr key={c.id}><td>{formatarDataHora(c.data)}</td><td>{c.estabelecimento}</td><td className="tabela__valor valor--saida">− {formatarMoeda(c.valor)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <h2>{tr('Simular uma compra')}</h2>
          <p className="ajuda">{tr('Demonstração: a compra fica registrada só neste navegador.')}</p>
          <form className="formulario formulario--linha" onSubmit={comprar} noValidate>
            <Campo rotulo={tr('Estabelecimento')} value={estabelecimento} onChange={(e) => setEstabelecimento(e.target.value)} maxLength={60} />
            <Campo rotulo={tr('Valor (R$)')} value={valor} onChange={(e) => setValor(e.target.value)} inputMode="decimal" placeholder="0,00" erro={erro} />
            <button className="botao" type="submit">{tr('Registrar')}</button>
          </form>
        </>
      )}
    </section>
  );
}
