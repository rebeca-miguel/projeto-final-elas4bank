import { denunciarDestino } from '../hooks/listaNegra';
import { operacoes, type Operacao } from '../hooks/operacoes';

/** Marca uma operação como golpe e coloca o destino na lista negra. Serve para a cliente e para a atendente. */
export function registrarGolpe(
  op: Omit<Operacao, 'status' | 'origem' | 'motivo' | 'payload'>,
  origem: Operacao['origem'],
  motivo: string,
) {
  const resto = operacoes.ler().filter((o) => o.id !== op.id && !(op.apiId !== undefined && o.apiId === op.apiId));
  operacoes.trocar([...resto, { ...op, status: 'GOLPE', origem, motivo }]);
  if (op.contaDestino && op.contaDestino !== '—') {
    denunciarDestino({ conta: op.contaDestino, nome: op.nomeDestino, cpf: op.cpfDestino }, op.apiId !== undefined ? `api-${op.apiId}` : op.id, motivo);
  }
}
