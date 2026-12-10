import { useEffect, useState } from 'react';
import type { Cliente } from '../api/types';
import { clientesApi } from '../api/servicos';
import { useAuth } from '../auth/AuthContext';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { formatarData, mascararCpfLgpd, nomeTipoConta } from '../utils/formatacao';
import { tr } from '../i18n';

/** Dados cadastrais (CPF mascarado, LGPD) e saída do banco. */
export function Configuracao() {
  const { sessao, sair } = useAuth();
  const { conta } = useContaAtiva();
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const clienteId = sessao?.clienteId;

  useEffect(() => {
    if (clienteId === undefined) return;
    clientesApi.buscar(clienteId).then(setCliente).catch(() => setCliente(null));
  }, [clienteId]);

  return (
    <section aria-labelledby="titulo-config">
      <h1 id="titulo-config">{tr('Configuração')}</h1>
      <h2>{tr('Meus dados')}</h2>
      {cliente ? (
        <dl className="dados-conta">
          <div><dt>{tr('Nome')}</dt><dd>{cliente.nome}</dd></div>
          <div><dt>CPF</dt><dd>{mascararCpfLgpd(cliente.cpf)}</dd></div>
          <div><dt>{tr('E-mail')}</dt><dd>{cliente.email}</dd></div>
          <div><dt>{tr('Nascimento')}</dt><dd>{formatarData(cliente.dataNascimento)}</dd></div>
        </dl>
      ) : (
        <p className="vazio">{tr('Carregando…')}</p>
      )}
      {conta && (
        <>
          <h2>{tr('Conta em uso')}</h2>
          <p>{nomeTipoConta(conta.tipoConta)} · {tr('Agência').toLowerCase()} {conta.agencia ?? '0001'} · {tr('Conta').toLowerCase()} {conta.numeroConta}</p>
        </>
      )}
      <p className="ajuda">{tr('Para mudar dados do cadastro, procure uma atendente.')}</p>
      <button type="button" className="botao" onClick={sair}>{tr('Sair do banco')}</button>
    </section>
  );
}
