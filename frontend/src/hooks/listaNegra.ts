import { criarListaLocal } from './listaLocal';
import { clientesApi, contasApi } from '../api/servicos';

/**
 * Lista negra (demonstração, guardada no navegador): destinos que clientes ou atendentes marcaram como golpe.
 * Numa versão real isto seria uma tabela no banco de dados do back-end, compartilhada por todos.
 */
export interface DestinoSuspeito {
  id: string;
  conta: string; // número da conta (6 dígitos)
  nome?: string;
  cpf?: string; // 11 dígitos
  operacoes: string[]; // chaves das operações denunciadas (evita contar a mesma duas vezes)
  motivos: string[];
  ultima: string; // ISO
}

export const listaNegra = criarListaLocal<DestinoSuspeito>('elas4bank.lista-negra');

export interface DadosDestino { conta: string; nome?: string; cpf?: string }

/** Procura o destino na lista: vale a mesma conta OU o mesmo CPF (a pessoa pode ter outra conta). */
export function acharNaLista(lista: DestinoSuspeito[], d: DadosDestino): DestinoSuspeito | undefined {
  return lista.find((x) => x.conta === d.conta || (!!d.cpf && !!x.cpf && x.cpf === d.cpf));
}

export const totalDenuncias = (d: DestinoSuspeito): number => d.operacoes.length;

/** Registra uma denúncia (cria o destino ou soma à que já existe). Devolve a lista nova. */
export function somarDenuncia(lista: DestinoSuspeito[], d: DadosDestino, chaveOperacao: string, motivo: string, agora = new Date().toISOString()): DestinoSuspeito[] {
  const atual = acharNaLista(lista, d);
  if (!atual) {
    return [...lista, { id: `ln-${d.conta}`, conta: d.conta, nome: d.nome, cpf: d.cpf, operacoes: [chaveOperacao], motivos: motivo ? [motivo] : [], ultima: agora }];
  }
  return lista.map((x) => x.id !== atual.id ? x : {
    ...x,
    nome: x.nome ?? d.nome,
    cpf: x.cpf ?? d.cpf,
    operacoes: x.operacoes.includes(chaveOperacao) ? x.operacoes : [...x.operacoes, chaveOperacao],
    motivos: motivo && !x.motivos.includes(motivo) ? [...x.motivos, motivo] : x.motivos,
    ultima: agora,
  });
}

export function denunciarDestino(d: DadosDestino, chaveOperacao: string, motivo: string) {
  const antes = listaNegra.ler();
  listaNegra.trocar(somarDenuncia(antes, d, chaveOperacao, motivo));
}

/** Descobre nome e CPF do dono de uma conta (melhor esforço: se a API falhar, usa só o número). */
export async function identificarDestino(numeroConta: string): Promise<DadosDestino> {
  try {
    const contas = await contasApi.listar();
    const c = contas.find((x) => x.numeroConta === numeroConta);
    if (!c) return { conta: numeroConta };
    let cpf: string | undefined;
    try {
      const clientes = await clientesApi.listar();
      cpf = clientes.find((x) => x.id === c.clienteId)?.cpf?.replace(/\D/g, '');
    } catch { /* sem CPF: segue só com a conta */ }
    return { conta: numeroConta, nome: c.nomeCliente, cpf };
  } catch {
    return { conta: numeroConta };
  }
}
