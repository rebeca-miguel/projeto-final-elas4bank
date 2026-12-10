import { useState, type FormEvent } from 'react';
import { transacoesApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { Campo } from '../components/Campo';
import { useAcao } from '../hooks/useAcao';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { formatarDataHora, formatarMoeda, lerValorMonetario } from '../utils/formatacao';
import { validarValor } from '../utils/validacao';
import { tr } from '../i18n';

/** Depósito na própria conta. É uma simulação: em um banco de verdade o dinheiro entraria por boleto, Pix ou caixa. */
export function Deposito() {
  const { conta } = useContaAtiva();
  const [valor, setValor] = useState('');
  const [erroValor, setErroValor] = useState<string>();
  const { executar, carregando, erro, resultado, limpar } = useAcao(transacoesApi.processar);

  if (!conta) return (
    <section aria-labelledby="titulo-dep">
      <h1 id="titulo-dep">{tr('Depositar')}</h1>
      <p className="vazio">{tr('Você ainda não tem conta. Procure uma atendente.')}</p>
    </section>
  );

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    limpar();
    const problema = validarValor(valor);
    setErroValor(problema ?? undefined);
    if (problema) return;
    const ok = await executar({ tipo: 'DEPOSITO', valor: lerValorMonetario(valor) as number, descricao: tr('Depósito'), contaOrigem: null, contaDestino: conta.numeroConta });
    if (ok) setValor('');
  };

  return (
    <section aria-labelledby="titulo-dep">
      <h1 id="titulo-dep">{tr('Depositar dinheiro')}</h1>
      <p className="ajuda">{tr('O dinheiro entra na conta {c}. Depósito de demonstração: não é cobrado nada.', { c: conta.numeroConta })}</p>
      <form className="formulario" onSubmit={enviar} noValidate>
        <Campo rotulo={tr('Valor (R$)')} value={valor} onChange={(e) => { setValor(e.target.value); setErroValor(undefined); }} erro={erroValor} inputMode="decimal" placeholder="0,00" />
        <button className="botao" type="submit" disabled={carregando}>
          {carregando ? tr('Depositando…') : tr('Depositar')}
        </button>
      </form>
      {erro && <AlertaErro erro={erro} />}
      {resultado && (
        <Alerta tipo="sucesso" titulo={tr('Depósito concluído!')}>
          <p className="numero-grande">{formatarMoeda(resultado.valor)}</p>
          <p>{tr('{d}. Veja o novo saldo em Extrato.', { d: formatarDataHora(resultado.dataHora) })}</p>
        </Alerta>
      )}
    </section>
  );
}
