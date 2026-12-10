import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { TransacaoRequest } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { acharNaLista, identificarDestino, listaNegra } from '../hooks/listaNegra';
import { operacoes } from '../hooks/operacoes';
import { transacoesApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { Campo } from '../components/Campo';
import { ValidacaoToken } from '../components/ValidacaoToken';
import { useAcao } from '../hooks/useAcao';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { lancamentos } from '../hooks/lancamentos';
import { novoId } from '../hooks/listaLocal';
import { formatarData, formatarDataHora, formatarMoeda, lerValorMonetario, soDigitos } from '../utils/formatacao';
import { comMarca, hojeIso, type Marca } from '../utils/modalidade';
import { numeroContaValido, validarValor } from '../utils/validacao';
import { tr } from '../i18n';

type CampoTransf = 'destino' | 'agencia' | 'valor' | 'data';

/** Pix (na hora) ou TED (pode ser agendada). As duas saem da conta escolhida no menu e passam pelo antifraude. */
export function Transferir({ modalidade }: { modalidade: Extract<Marca, 'PIX' | 'TED'> }) {
  const pix = modalidade === 'PIX';
  const { conta } = useContaAtiva();
  const [destino, setDestino] = useState('');
  const [agencia, setAgencia] = useState('0001');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState('');
  const [pedirToken, setPedirToken] = useState(false);
  const [agendada, setAgendada] = useState<string | null>(null);
  const [emAnalise, setEmAnalise] = useState(false);
  const ultima = useRef<TransacaoRequest | null>(null);
  const { sessao } = useAuth();
  const [erros, setErros] = useState<Partial<Record<CampoTransf, string>>>({});
  const { executar, carregando, erro, resultado, limpar } = useAcao(transacoesApi.processar);
  const titulo = pix ? 'Pix' : 'TED';

  // Antifraude barrou: a operação vai para a atendente (painel "Suspeitas"), que pode aprovar depois de falar com a cliente.
  useEffect(() => {
    const pedido = ultima.current;
    if (!erro?.bloqueadoPeloAntifraude || !pedido) return;
    ultima.current = null;
    void guardarSuspeita(pedido, erro.motivoAntifraude ?? 'Bloqueada pelo antifraude');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [erro]);

  async function guardarSuspeita(pedido: TransacaoRequest, motivo: string) {
    const d = await identificarDestino(pedido.contaDestino ?? '');
    operacoes.adicionar({
      id: novoId(), dataHora: new Date().toISOString(), contaOrigem: pedido.contaOrigem ?? '', nomeOrigem: sessao?.nome,
      contaDestino: d.conta, nomeDestino: d.nome, cpfDestino: d.cpf, valor: pedido.valor, modalidade,
      descricao: (pedido.descricao ?? '').replace(/^\[(PIX|TED)\]\s*/, ''), status: 'SUSPEITA', motivo, origem: 'AUTO', payload: pedido,
    });
    setEmAnalise(true);
  }

  if (!conta) return (
    <section aria-labelledby="titulo-transf">
      <h1 id="titulo-transf">{titulo}</h1>
      <p className="vazio">{tr('Você ainda não tem conta. Procure uma atendente.')}</p>
    </section>
  );

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    limpar();
    setAgendada(null);
    setEmAnalise(false);
    const encontrados: Partial<Record<CampoTransf, string>> = {};
    if (!numeroContaValido(destino)) encontrados.destino = tr('Informe o número da conta com 6 dígitos.');
    else if (destino === conta.numeroConta) encontrados.destino = tr('A conta de destino deve ser diferente da sua.');
    if (!pix && !/^\d{4}$/.test(agencia)) encontrados.agencia = tr('A agência tem 4 dígitos.');
    const problemaValor = validarValor(valor);
    if (problemaValor) encontrados.valor = problemaValor;
    if (!pix && data && data < hojeIso()) encontrados.data = tr('Escolha uma data de hoje em diante.');
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    setPedirToken(true); // antes de enviar, confirma com o código de segurança
  };

  const concluir = async () => {
    setPedirToken(false);
    const valorNumero = lerValorMonetario(valor) as number;
    if (!pix && data > hojeIso()) {
      lancamentos.adicionar({ id: novoId(), conta: conta.numeroConta, tipo: 'TED', descricao: descricao.trim() || tr('TED agendada'), valor: valorNumero, data, destino });
      setAgendada(data);
      setDestino('');
      setValor('');
      setDescricao('');
      setData('');
      return;
    }
    const pedido: TransacaoRequest = {
      tipo: 'TRANSFERENCIA',
      valor: valorNumero,
      descricao: comMarca(modalidade, descricao.trim()),
      contaOrigem: conta.numeroConta,
      contaDestino: soDigitos(destino),
    };
    // Camada preventiva: destino já denunciado por outras clientes não sai sem a atendente.
    if (listaNegra.ler().length > 0) {
      const d = await identificarDestino(pedido.contaDestino ?? '');
      if (acharNaLista(listaNegra.ler(), d)) {
        await guardarSuspeita(pedido, 'Destino com denúncias de golpe');
        setValor(''); setDescricao(''); setDestino('');
        return;
      }
    }
    ultima.current = pedido;
    const ok = await executar(pedido);
    if (ok) {
      ultima.current = null;
      setValor('');
      setDescricao('');
      setDestino('');
    }
  };

  return (
    <section aria-labelledby="titulo-transf">
      <h1 id="titulo-transf">{pix ? tr('Transferir por Pix') : tr('Transferir por TED')}</h1>
      <p className="ajuda">
        {tr('Saindo da conta {c} (agência {a}).', { c: conta.numeroConta, a: conta.agencia ?? '0001' })} {pix ? tr('O Pix cai na hora.') : tr('A TED pode ser agendada para uma data futura.')}
      </p>
      {pedirToken && (
        <ValidacaoToken
          resumo={tr('{m} de {v} para a conta {c}', { m: titulo, v: formatarMoeda(lerValorMonetario(valor) ?? 0), c: destino })}
          aoConfirmar={() => void concluir()}
          aoCancelar={() => setPedirToken(false)}
        />
      )}
      <form className="formulario" hidden={pedirToken} onSubmit={enviar} noValidate>
        {!pix && <Campo rotulo={tr('Banco')} value="Elas4Bank" readOnly />}
        {!pix && <Campo rotulo={tr('Agência de destino')} value={agencia} onChange={(e) => { setAgencia(soDigitos(e.target.value).slice(0, 4)); setErros((x) => ({ ...x, agencia: undefined })); }} erro={erros.agencia} inputMode="numeric" />}
        <Campo rotulo={pix ? tr('Chave Pix (número da conta)') : tr('Conta de destino')} value={destino} onChange={(e) => { setDestino(soDigitos(e.target.value).slice(0, 6)); setErros((x) => ({ ...x, destino: undefined })); }} erro={erros.destino} inputMode="numeric" placeholder={tr('6 dígitos')} autoComplete="off" />
        <Campo rotulo={tr('Valor (R$)')} value={valor} onChange={(e) => { setValor(e.target.value); setErros((x) => ({ ...x, valor: undefined })); }} erro={erros.valor} inputMode="decimal" placeholder="0,00" />
        <Campo rotulo={tr('Descrição (opcional)')} value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={120} placeholder={tr('Ex.: aluguel')} />
        {!pix && <Campo rotulo={tr('Agendar para (opcional)')} type="date" min={hojeIso()} value={data} onChange={(e) => { setData(e.target.value); setErros((x) => ({ ...x, data: undefined })); }} erro={erros.data} ajuda={tr('Deixe em branco para enviar agora.')} />}
        <button className="botao" type="submit" disabled={carregando}>
          {carregando ? tr('Processando…') : !pix && data > hojeIso() ? tr('Agendar TED') : tr('Enviar {m}', { m: titulo })}
        </button>
      </form>

      {erro && <AlertaErro erro={erro} />}
      {emAnalise && (
        <Alerta tipo="info" titulo={tr('Operação em análise')}>
          <p>{tr('Por segurança, esta operação foi enviada para a atendente. Nenhum valor saiu da conta. Ela vai falar com você (por telefone ou presencialmente) para confirmar.')}</p>
        </Alerta>
      )}
      {agendada && (
        <Alerta tipo="info" titulo={tr('TED agendada!')}>
          <p>{tr('Ela aparece em “Lançamentos futuros” e vence em {d}. Lá você paga na hora ou cancela.', { d: formatarData(agendada) })}</p>
        </Alerta>
      )}
      {resultado && (
        <Alerta tipo="sucesso" titulo={tr('{m} enviado!', { m: titulo })}>
          <p className="numero-grande">{formatarMoeda(resultado.valor)}</p>
          <p>{tr('Para a conta {c} · {d}', { c: resultado.contaDestino, d: formatarDataHora(resultado.dataHora) })}</p>
        </Alerta>
      )}
    </section>
  );
}
