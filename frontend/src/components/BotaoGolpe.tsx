import { useState } from 'react';
import type { Transacao } from '../api/types';
import { novoId } from '../hooks/listaLocal';
import { operacoes } from '../hooks/operacoes';
import { registrarGolpe } from '../utils/golpes';
import { lerMarca } from '../utils/modalidade';
import { tr } from '../i18n';

/** Na linha de um Pix/TED enviado: a cliente avisa que foi golpe. O destino vai para a lista negra. */
export function BotaoGolpe({ t, saida }: { t: Transacao; saida: boolean }) {
  const [confirmando, setConfirmando] = useState(false);
  const registros = operacoes.usar();
  const { marca, texto } = lerMarca(t.descricao);
  if (!saida || t.tipo !== 'TRANSFERENCIA' || !t.contaDestino) return null;
  if (registros.some((o) => o.apiId === t.id && o.status === 'GOLPE')) return <span className="selo selo--perigo">{tr('Golpe informado')}</span>;

  if (!confirmando) {
    return <button className="botao botao--secundario" type="button" onClick={() => setConfirmando(true)}>{tr('Fui vítima de golpe')}</button>;
  }
  return (
    <span className="confirma-golpe" role="group" aria-label={tr('Confirmar denúncia de golpe')}>
      <span>{tr('Marcar como golpe?')}</span>
      <button className="botao" type="button" onClick={() => {
        registrarGolpe({
          id: novoId(), apiId: t.id, dataHora: t.dataHora, contaOrigem: t.contaOrigem?.numeroConta ?? '', nomeOrigem: t.contaOrigem?.cliente?.nome,
          contaDestino: t.contaDestino?.numeroConta ?? '', nomeDestino: t.contaDestino?.cliente?.nome, cpfDestino: t.contaDestino?.cliente?.cpf?.replace(/\D/g, ''),
          valor: t.valor, modalidade: marca, descricao: texto,
        }, 'CLIENTE', 'Informado pela cliente como golpe');
        setConfirmando(false);
      }}>{tr('Sim, foi golpe')}</button>
      <button className="botao botao--secundario" type="button" onClick={() => setConfirmando(false)}>{tr('Cancelar')}</button>
    </span>
  );
}
