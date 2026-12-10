import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ContaResumo } from '../api/types';
import { contasApi } from '../api/servicos';
import { ExtratoConta } from '../components/ExtratoConta';
import { nomeTipoConta } from '../utils/formatacao';
import { tr } from '../i18n';

/** Visão da atendente: todas as contas criadas; ao escolher uma, aparecem os dados e o extrato dela. */
export function ContasCriadas() {
  const [contas, setContas] = useState<ContaResumo[] | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [parametros, setParametros] = useSearchParams();
  const escolhida = Number(parametros.get('conta')) || null;

  useEffect(() => {
    let ativo = true;
    contasApi
      .listar()
      .then((l) => ativo && setContas(l))
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <section aria-labelledby="titulo-contas">
      <h1 id="titulo-contas">{tr('Contas criadas')}</h1>
      {falhou && <p className="vazio">{tr('Não consegui carregar as contas. Confira se o back-end está ligado.')}</p>}
      {!falhou && !contas && <p className="vazio">{tr('Carregando…')}</p>}
      {contas && contas.length === 0 && <p className="vazio">{tr('Nenhuma conta criada ainda. Use “Cadastrar cliente” no menu.')}</p>}
      {contas && contas.length > 0 && (
        <div className="mestre-detalhe">
          <ul className="lista-contas" aria-label={tr('Contas criadas')}>
            {contas.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`lista-contas__item${escolhida === c.id ? ' lista-contas__item--ativo' : ''}`}
                  aria-pressed={escolhida === c.id}
                  onClick={() => setParametros({ conta: String(c.id) })}
                >
                  <strong>{c.nomeCliente}</strong>
                  <span>{tr('Conta')} {c.numeroConta} · {nomeTipoConta(c.tipoConta)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mestre-detalhe__painel">
            {escolhida ? <ExtratoConta contaId={escolhida} visao="atendente" /> : <p className="vazio">{tr('Escolha uma conta na lista para ver os detalhes.')}</p>}
          </div>
        </div>
      )}
    </section>
  );
}
