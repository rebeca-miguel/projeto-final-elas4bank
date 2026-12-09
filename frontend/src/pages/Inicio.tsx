import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contasApi } from '../api/servicos';
import { useContasSalvas } from '../hooks/useContasSalvas';
import { formatarMoeda, nomeTipoConta } from '../utils/formatacao';

const passos = [
  { para: '/clientes/novo', titulo: 'Cadastrar cliente', texto: 'Nome, CPF, e-mail e data de nascimento' },
  { para: '/contas/nova', titulo: 'Abrir conta', texto: 'Corrente ou poupança, agência 0001' },
  { para: '/operacoes', titulo: 'Movimentar', texto: 'Depósito, saque e transferência' },
  { para: '/extrato', titulo: 'Acompanhar', texto: 'Saldo e extrato da conta' },
];

type Saldo = number | 'indisponivel' | undefined;

export function Inicio() {
  const { contas, limpar } = useContasSalvas();
  const [saldos, setSaldos] = useState<Record<number, Saldo>>({});

  useEffect(() => {
    let ativo = true;
    contas.forEach((c) =>
      contasApi
        .buscar(c.id)
        .then((conta) => ativo && setSaldos((s) => ({ ...s, [c.id]: conta.saldo })))
        .catch(() => ativo && setSaldos((s) => ({ ...s, [c.id]: 'indisponivel' }))),
    );
    return () => {
      ativo = false;
    };
  }, [contas]);

  return (
    <section aria-labelledby="titulo-inicio">
      <div className="destaque-inicio">
        <h1 id="titulo-inicio">Seu banco digital, protegido contra golpes</h1>
        <p>
          Cadastre clientes, abra contas e movimente dinheiro. Toda transferência passa pelo antifraude, construído com as
          regras que o nosso modelo de Machine Learning aprendeu no Projeto 3.
        </p>
      </div>

      <ol className="passos">
        {passos.map((p, i) => (
          <li key={p.para}>
            <Link to={p.para} className="passo">
              <span className="passo__numero" aria-hidden="true">{i + 1}</span>
              <strong>{p.titulo}</strong>
              <small>{p.texto}</small>
            </Link>
          </li>
        ))}
      </ol>

      <div className="secao-cabecalho">
        <h2>Minhas contas</h2>
        {contas.length > 0 && (
          <button type="button" className="botao botao--secundario" onClick={limpar}>
            Limpar lista
          </button>
        )}
      </div>
      <p className="ajuda">
        Contas abertas por esta tela neste navegador. Para começar do zero, use “Limpar lista”.
      </p>
      {contas.length === 0 ? (
        <p className="vazio">Nenhuma conta ainda. Comece cadastrando uma cliente.</p>
      ) : (
        <ul className="grade-contas">
          {contas.map((c) => {
            const saldo = saldos[c.id];
            return (
              <li key={c.id} className="cartao-conta">
                <span className="cartao-conta__numero">Conta {c.numeroConta}</span>
                <span className="cartao-conta__info">
                  {c.titular} · {nomeTipoConta(c.tipoConta)} · Ag. 0001
                </span>
                <span className="cartao-conta__saldo">
                  {saldo === undefined ? 'Carregando…' : saldo === 'indisponivel' ? 'Indisponível' : formatarMoeda(saldo)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
