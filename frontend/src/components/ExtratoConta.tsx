import { useEffect, useState, type ReactNode } from 'react';
import type { Cartao, Conta, Transacao } from '../api/types';
import { cartoesApi, contasApi, transacoesApi } from '../api/servicos';
import { useAuth } from '../auth/AuthContext';
import { AlertaErro } from './Alerta';
import { SaldoCard } from './SaldoCard';
import { TabelaMovimentacoes } from './TabelaMovimentacoes';
import { BotaoGolpe } from './BotaoGolpe';
import { useAcao } from '../hooks/useAcao';
import { formatarData, formatarDataHora, formatarMoeda, mascaraCpfDigitacao, nomeTipoConta } from '../utils/formatacao';
import { tr } from '../i18n';

interface Resultado {
  conta: Conta;
  transacoes: Transacao[];
}

const carregar = async (id: number): Promise<Resultado> => {
  const [conta, transacoes] = await Promise.all([contasApi.buscar(id), transacoesApi.extrato(id)]);
  return { conta, transacoes };
};

/**
 * Saldo + extrato de uma conta. `visao="atendente"` mostra também os dados da conta
 * (id, número, data de criação, nome da cliente); `visao="cliente"` mostra o saldo em destaque.
 */
export function ExtratoConta({ contaId, visao, entre, aoCarregar }: { contaId: number; visao: 'cliente' | 'atendente'; entre?: ReactNode; aoCarregar?: () => void }) {
  const { executar, carregando, erro, resultado } = useAcao(carregar);
  const { sessao } = useAuth();
  const [cartoes, setCartoes] = useState<Cartao[]>([]);

  useEffect(() => {
    void executar(contaId);
  }, [contaId, executar]);

  const carregou = resultado?.conta.id === contaId;
  useEffect(() => {
    if (carregou) aoCarregar?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carregou]);

  const numero = resultado?.conta.numeroConta;
  useEffect(() => {
    if (visao !== 'atendente' || !numero) return;
    cartoesApi.daConta(numero).then(setCartoes).catch(() => setCartoes([]));
  }, [visao, numero]);

  if (erro) return <AlertaErro erro={erro} />;
  if (!resultado || resultado.conta.id !== contaId) return <p className="vazio">{carregando ? tr('Carregando…') : ''}</p>;
  const { conta, transacoes } = resultado;

  return (
    <div className="extrato-conta">
      {visao === 'atendente' ? (
        <dl className="dados-conta" aria-label={tr('Dados da conta {n}', { n: conta.numeroConta })}>
          <div><dt>{tr('Cliente')}</dt><dd>{conta.cliente?.nome ?? '—'}</dd></div>
          <div><dt>{tr('Número da conta')}</dt><dd>{conta.numeroConta}</dd></div>
          <div><dt>{tr('ID da conta')}</dt><dd>{conta.id}</dd></div>
          <div><dt>{tr('Criada em')}</dt><dd>{formatarDataHora(conta.dataAbertura)}</dd></div>
          <div><dt>CPF</dt><dd>{mascaraCpfDigitacao(conta.cliente?.cpf ?? '')}</dd></div>
          <div><dt>{tr('E-mail')}</dt><dd>{conta.cliente?.email ?? '—'}</dd></div>
          <div><dt>{tr('Nascimento')}</dt><dd>{conta.cliente?.dataNascimento ? formatarData(conta.cliente.dataNascimento) : '—'}</dd></div>
          <div><dt>{tr('Tipo')}</dt><dd>{nomeTipoConta(conta.tipoConta)} · {tr('Ag.')} {conta.agencia}</dd></div>
          <div><dt>{tr('Situação')}</dt><dd>{conta.bloqueada ? tr('Bloqueada') : tr('Ativa')}</dd></div>
          <div><dt>{tr('Cartões')}</dt><dd>{cartoes.length === 0 ? tr('Nenhum') : cartoes.map((c) => `${c.tipoCartao === 'CREDITO' ? tr('Crédito') : tr('Débito')} ${tr('final')} ${c.numeroCartao.slice(-4)}${c.bloqueado ? ` (${tr('bloqueado')})` : ''}`).join(' · ')}</dd></div>
          <div className="dados-conta__saldo"><dt>{tr('Saldo')}</dt><dd>{formatarMoeda(conta.saldo)}</dd></div>
        </dl>
      ) : (
        <SaldoCard nome={sessao?.nome} saldo={conta.saldo} bloqueada={conta.bloqueada} />
      )}

      {entre}

      <h2>{tr('Extrato')}</h2>
      {transacoes.length === 0 ? (
        <p className="vazio">{tr('Nenhuma movimentação ainda.')}</p>
      ) : (
        <TabelaMovimentacoes transacoes={transacoes} contaId={conta.id} numeroConta={conta.numeroConta} acao={visao === 'cliente' ? (t, saida) => <BotaoGolpe t={t} saida={saida} /> : undefined} />
      )}
    </div>
  );
}
