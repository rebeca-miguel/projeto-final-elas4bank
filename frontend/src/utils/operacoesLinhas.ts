import type { Transacao } from '../api/types';
import type { DestinoSuspeito } from '../hooks/listaNegra';
import { acharNaLista } from '../hooks/listaNegra';
import type { CanalAprovacao, Operacao, StatusOperacao } from '../hooks/operacoes';
import { lerMarca, type Marca } from './modalidade';

/** Uma linha das três tabelas da atendente (junta o que veio da API com os registros locais). */
export interface LinhaOperacao {
  chave: string;
  apiId?: number;
  dataHora: string;
  tipo: string;
  contaOrigem: string;
  nomeOrigem?: string;
  contaDestino: string;
  nomeDestino?: string;
  cpfDestino?: string;
  valor: number;
  modalidade: Marca | null;
  descricao: string;
  status: StatusOperacao;
  motivo?: string;
  origem?: Operacao['origem'];
  aprovadaPor?: string;
  canal?: CanalAprovacao;
  registro?: Operacao;
  /** Destino já denunciado antes (só calculado para o que ainda não foi decidido). */
  denunciado?: DestinoSuspeito;
}

/** Operações do extrato são legítimas (APROVADA), a não ser que exista um registro local mudando isso. */
export function montarLinhas(transacoes: Transacao[], locais: Operacao[], lista: DestinoSuspeito[]): LinhaOperacao[] {
  const vistas = new Set<number>();
  const linhas: LinhaOperacao[] = [];

  for (const t of transacoes) {
    if (vistas.has(t.id)) continue; // a transferência aparece no extrato das duas contas
    vistas.add(t.id);
    const reg = locais.find((o) => o.apiId === t.id);
    const { marca, texto } = lerMarca(t.descricao);
    linhas.push({
      chave: `api-${t.id}`,
      apiId: t.id,
      dataHora: t.dataHora,
      tipo: t.tipo,
      contaOrigem: t.contaOrigem?.numeroConta ?? '—',
      nomeOrigem: t.contaOrigem?.cliente?.nome,
      contaDestino: t.contaDestino?.numeroConta ?? '—',
      nomeDestino: t.contaDestino?.cliente?.nome,
      cpfDestino: t.contaDestino?.cliente?.cpf?.replace(/\D/g, ''),
      valor: t.valor,
      modalidade: marca,
      descricao: texto,
      status: reg?.status ?? 'APROVADA',
      motivo: reg?.motivo,
      origem: reg?.origem,
      aprovadaPor: reg?.aprovadaPor,
      canal: reg?.canal,
      registro: reg,
    });
  }

  for (const o of locais) {
    if (o.apiId !== undefined) continue; // já representada pela linha da API
    linhas.push({
      chave: o.id,
      dataHora: o.dataHora,
      tipo: 'TRANSFERENCIA',
      contaOrigem: o.contaOrigem,
      nomeOrigem: o.nomeOrigem,
      contaDestino: o.contaDestino,
      nomeDestino: o.nomeDestino,
      cpfDestino: o.cpfDestino,
      valor: o.valor,
      modalidade: o.modalidade,
      descricao: o.descricao,
      status: o.status,
      motivo: o.motivo,
      origem: o.origem,
      aprovadaPor: o.aprovadaPor,
      canal: o.canal,
      registro: o,
    });
  }

  for (const l of linhas) {
    if (l.status === 'SUSPEITA' && l.contaDestino !== '—') {
      l.denunciado = acharNaLista(lista, { conta: l.contaDestino, cpf: l.cpfDestino });
    }
  }
  return linhas.sort((a, b) => b.dataHora.localeCompare(a.dataHora));
}

export const porStatus = (linhas: LinhaOperacao[], s: StatusOperacao) => linhas.filter((l) => l.status === s);
