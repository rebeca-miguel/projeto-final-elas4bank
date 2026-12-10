import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cartoesApi, contasApi, transacoesApi } from '../api/servicos';
import type { Cartao, Conta, Transacao } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Alerta } from '../components/Alerta';
import { SaldoCard } from '../components/SaldoCard';
import { TabelaMovimentacoes } from '../components/TabelaMovimentacoes';
import { lancamentos } from '../hooks/lancamentos';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { tr } from '../i18n';
import { formatarData } from '../utils/formatacao';
import { hojeIso } from '../utils/modalidade';
import { clienteIdDaSessao, lerCelular } from '../utils/seguranca';

const QUANTAS = 5;

interface AlertaInicio {
  chave: string;
  tipo: 'erro' | 'info' | 'antifraude';
  titulo: string;
  texto: string;
  para?: string;
  link?: string;
}

/** Início da cliente: saudação, saldo (disponível e bloqueado), alertas e as últimas movimentações. */
export function Inicio() {
  const { sessao } = useAuth();
  const { conta } = useContaAtiva();
  const [dados, setDados] = useState<Conta | null>(null);
  const [ultimas, setUltimas] = useState<Transacao[] | null>(null);
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const futuros = lancamentos.usar().filter((l) => l.conta === conta?.numeroConta);
  const id = conta?.id;
  const numero = conta?.numeroConta;

  useEffect(() => {
    if (id === undefined) return;
    setDados(null);
    setUltimas(null);
    contasApi.buscar(id).then(setDados).catch(() => setDados(null));
    transacoesApi
      .extrato(id)
      .then((l) => setUltimas([...l].sort((a, b) => b.dataHora.localeCompare(a.dataHora)).slice(0, QUANTAS)))
      .catch(() => setUltimas([]));
  }, [id]);

  useEffect(() => {
    if (!numero) return;
    cartoesApi.daConta(numero).then(setCartoes).catch(() => setCartoes([]));
  }, [numero]);

  const clienteId = clienteIdDaSessao();
  const semCelular = clienteId !== null && !lerCelular(clienteId);
  const vencendo = futuros.filter((l) => l.data <= hojeIso()).sort((a, b) => a.data.localeCompare(b.data));
  const bloqueados = cartoes.filter((c) => c.bloqueado);
  const saldoBaixo = dados !== null && !dados.bloqueada && dados.saldo < 100;

  const alertas: AlertaInicio[] = [];
  if (dados?.bloqueada) alertas.push({ chave: 'conta', tipo: 'erro', titulo: tr('Conta bloqueada'), texto: tr('Sua conta está bloqueada e não faz movimentações. Procure uma atendente.') });
  if (bloqueados.length > 0) alertas.push({ chave: 'cartao', tipo: 'antifraude', titulo: tr('Cartão bloqueado'), texto: tr('Você tem {n} cartão(ões) bloqueado(s).', { n: bloqueados.length }), para: '/cartao', link: tr('Ver cartões') });
  if (vencendo[0]) alertas.push({ chave: 'venc', tipo: 'antifraude', titulo: tr('Lançamento vencendo'), texto: tr('{t} vence em {d}.', { t: vencendo[0].descricao, d: formatarData(vencendo[0].data) }), para: '/lancamentos', link: tr('Ver lançamentos futuros') });
  if (saldoBaixo) alertas.push({ chave: 'baixo', tipo: 'info', titulo: tr('Saldo baixo'), texto: tr('Seu saldo está abaixo de R$ 100,00.'), para: '/deposito', link: tr('Depositar') });
  if (semCelular) alertas.push({ chave: 'cel', tipo: 'info', titulo: tr('Celular seguro não cadastrado'), texto: tr('Cadastre um celular para receber os códigos de segurança por SMS.'), para: '/celular-seguro', link: tr('Cadastrar celular seguro') });

  const primeiroNome = sessao?.nome.split(' ')[0] ?? '';
  return (
    <section aria-labelledby="titulo-inicio">
      <h1 id="titulo-inicio">{tr('Olá, {n}!', { n: primeiroNome })}</h1>
      {conta ? (
        <>
          {dados && <SaldoCard nome={sessao?.nome} saldo={dados.saldo} bloqueada={dados.bloqueada} detalhar />}

          <h2>{tr('Alertas')}</h2>
          {alertas.length === 0 ? (
            <p className="vazio">{tr('Tudo certo por aqui. Nenhum alerta.')}</p>
          ) : (
            <div className="alertas">
              {alertas.map((a) => (
                <Alerta key={a.chave} tipo={a.tipo} titulo={a.titulo}>
                  <p>{a.texto} {a.para && <Link to={a.para}>{a.link}</Link>}</p>
                </Alerta>
              ))}
            </div>
          )}

          <div className="secao-cabecalho">
            <h2>{tr('Últimas movimentações')}</h2>
            <Link to="/extrato">{tr('Ver extrato completo')}</Link>
          </div>
          {ultimas === null ? (
            <p className="vazio">{tr('Carregando…')}</p>
          ) : ultimas.length === 0 ? (
            <p className="vazio">{tr('Nenhuma movimentação ainda.')}</p>
          ) : (
            <TabelaMovimentacoes transacoes={ultimas} contaId={conta.id} numeroConta={conta.numeroConta} />
          )}
        </>
      ) : (
        <p className="vazio">{tr('Você ainda não tem conta. Procure uma atendente.')}</p>
      )}
    </section>
  );
}
