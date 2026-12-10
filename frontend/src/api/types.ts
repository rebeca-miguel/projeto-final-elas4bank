// Tipos que espelham os DTOs e as entidades do back-end (pacote com.example.elas4bank).
// Manter estes tipos iguais ao Java é o "contrato" entre front e back.

export type TipoConta = 'CORRENTE' | 'POUPANCA';
export type TipoTransacao = 'DEPOSITO' | 'SAQUE' | 'TRANSFERENCIA';

/** ClienteRequestDTO */
export interface ClienteRequest {
  nome: string;
  cpf: string; // somente os 11 dígitos
  email: string;
  dataNascimento: string; // yyyy-MM-dd
}

/** Entidade Cliente, devolvida por /clientes */
export interface Cliente {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  dataNascimento: string;
}

/** ContaResponseDTO, devolvido pela lista GET /contas */
export interface ContaResumo {
  id: number;
  numeroConta: string;
  agencia: string;
  tipoConta: TipoConta;
  saldo: number;
  dataAbertura: string;
  clienteId: number;
  nomeCliente: string;
}

/** ContaRequestDTO */
export interface ContaRequest {
  clienteId: number;
  agencia: string;
  tipoConta: TipoConta;
}

/** Entidade Conta, devolvida por /contas */
export interface Conta {
  id: number;
  numeroConta: string;
  agencia: string;
  tipoConta: TipoConta;
  saldo: number;
  bloqueada: boolean;
  dataAbertura: string;
  cliente: Cliente;
}

/** TransacaoRequestDTO: contaOrigem e contaDestino são NÚMEROS de conta (texto) */
export interface TransacaoRequest {
  tipo: TipoTransacao;
  valor: number;
  descricao?: string | null;
  contaOrigem?: string | null;
  contaDestino?: string | null;
  /** Liberação da atendente (identidade e autorização confirmadas). O back-end precisa aceitar estes campos para pular o antifraude. */
  aprovadaPeloAtendente?: boolean;
  canalAprovacao?: 'PRESENCIAL' | 'TELEFONE';
}

/** TransacaoResponseDTO */
export interface TransacaoResponse {
  id: number;
  tipo: TipoTransacao;
  valor: number;
  dataHora: string;
  descricao: string | null;
  status: string;
  contaOrigem: string | null;
  contaDestino: string | null;
}

/** Entidade Transacao, devolvida pelo extrato (/transacoes/conta/{id}) */
export interface Transacao {
  id: number;
  tipo: TipoTransacao;
  valor: number;
  dataHora: string;
  descricao: string | null;
  contaOrigem: Conta | null;
  contaDestino: Conta | null;
}

/** CartaoResponseDTO (o CVV não é usado no front) */
export interface Cartao {
  id: number;
  numeroCartao: string;
  tipoCartao: 'CREDITO' | 'DEBITO';
  nomeTitular: string;
  validade: string;
  limite: number;
  bloqueado: boolean;
  numeroConta: string;
}

/** CartaoRequestDTO */
export interface CartaoRequest {
  numeroConta: string;
  tipoCartao: 'CREDITO' | 'DEBITO';
  limite: number;
}

/** ErroRespostaDTO, devolvido pelo GlobalExceptionHandler */
export interface ErroResposta {
  timestamp?: string;
  status?: number;
  erro?: string;
  mensagem?: string;
  detalhes?: string[];
}

/** PerguntaDTO (Eva): conversa separa a memória de cada pessoa */
export interface PerguntaRequest {
  conversa: string;
  texto: string;
}

/** RespostaDTO (Eva) */
export interface RespostaEva {
  texto: string;
}
