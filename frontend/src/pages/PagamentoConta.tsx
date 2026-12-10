import { useState, type FormEvent } from 'react';
import { transacoesApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { Campo } from '../components/Campo';
import { ValidacaoToken } from '../components/ValidacaoToken';
import { useAcao } from '../hooks/useAcao';
import { useContaAtiva } from '../hooks/useContaAtiva';
import { lancamentos } from '../hooks/lancamentos';
import { novoId } from '../hooks/listaLocal';
import { formatarData, formatarMoeda, lerValorMonetario } from '../utils/formatacao';
import { comMarca, hojeIso } from '../utils/modalidade';
import { validarValor } from '../utils/validacao';
import { tr } from '../i18n';

/** Pagamento de conta: vence hoje, sai na hora; vence depois, vira lançamento futuro. */
export function PagamentoConta() {
  const { conta } = useContaAtiva();
  const [beneficiario, setBeneficiario] = useState('');
  const [codigo, setCodigo] = useState('');
  const [valor, setValor] = useState('');
  const [vencimento, setVencimento] = useState(hojeIso());
  const [erros, setErros] = useState<Partial<Record<'beneficiario' | 'valor' | 'vencimento', string>>>({});
  const [pedirToken, setPedirToken] = useState(false);
  const [agendada, setAgendada] = useState<string | null>(null);
  const { executar, carregando, erro, resultado, limpar } = useAcao(transacoesApi.processar);

  if (!conta) return (
    <section aria-labelledby="titulo-pag">
      <h1 id="titulo-pag">{tr('Pagamento de conta')}</h1>
      <p className="vazio">{tr('Você ainda não tem conta. Procure uma atendente.')}</p>
    </section>
  );

  const futuro = vencimento > hojeIso();

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    limpar();
    setAgendada(null);
    const encontrados: typeof erros = {};
    if (beneficiario.trim().length < 3) encontrados.beneficiario = tr('Informe quem vai receber (ex.: Conta de luz).');
    const problemaValor = validarValor(valor);
    if (problemaValor) encontrados.valor = problemaValor;
    if (!vencimento || vencimento < hojeIso()) encontrados.vencimento = tr('Escolha o dia de hoje ou uma data futura.');
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    setPedirToken(true); // antes de pagar, confirma com o código de segurança
  };

  const concluir = async () => {
    setPedirToken(false);
    const texto = codigo.trim() ? `${beneficiario.trim()} (${codigo.trim().slice(0, 12)}…)` : beneficiario.trim();
    const valorNumero = lerValorMonetario(valor) as number;
    if (futuro) {
      lancamentos.adicionar({ id: novoId(), conta: conta.numeroConta, tipo: 'CONTA', descricao: texto, valor: valorNumero, data: vencimento });
      setAgendada(vencimento);
    } else {
      const ok = await executar({ tipo: 'SAQUE', valor: valorNumero, descricao: comMarca('CONTA', texto), contaOrigem: conta.numeroConta, contaDestino: null });
      if (!ok) return;
    }
    setBeneficiario('');
    setCodigo('');
    setValor('');
  };

  return (
    <section aria-labelledby="titulo-pag">
      <h1 id="titulo-pag">{tr('Pagamento de conta')}</h1>
      <p className="ajuda">{tr('Pagando com o saldo da conta {c}.', { c: conta.numeroConta })}</p>
      {pedirToken && (
        <ValidacaoToken
          resumo={tr('Pagamento de {v} para {b}', { v: formatarMoeda(lerValorMonetario(valor) ?? 0), b: beneficiario.trim() })}
          aoConfirmar={() => void concluir()}
          aoCancelar={() => setPedirToken(false)}
        />
      )}
      <form className="formulario" hidden={pedirToken} onSubmit={enviar} noValidate>
        <Campo rotulo={tr('Quem vai receber')} value={beneficiario} onChange={(e) => { setBeneficiario(e.target.value); setErros((x) => ({ ...x, beneficiario: undefined })); }} erro={erros.beneficiario} placeholder={tr('Ex.: Conta de luz')} maxLength={80} />
        <Campo rotulo={tr('Código de barras (opcional)')} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/[^\d. ]/g, ''))} inputMode="numeric" maxLength={60} />
        <Campo rotulo={tr('Valor (R$)')} value={valor} onChange={(e) => { setValor(e.target.value); setErros((x) => ({ ...x, valor: undefined })); }} erro={erros.valor} inputMode="decimal" placeholder="0,00" />
        <Campo rotulo={tr('Vencimento')} type="date" min={hojeIso()} value={vencimento} onChange={(e) => { setVencimento(e.target.value); setErros((x) => ({ ...x, vencimento: undefined })); }} erro={erros.vencimento} ajuda={futuro ? tr('Vence depois de hoje: fica em Lançamentos futuros.') : tr('Vence hoje: o pagamento sai agora.')} />
        <button className="botao" type="submit" disabled={carregando}>
          {carregando ? tr('Pagando…') : futuro ? tr('Agendar pagamento') : tr('Pagar agora')}
        </button>
      </form>
      {erro && <AlertaErro erro={erro} />}
      {agendada && (
        <Alerta tipo="info" titulo={tr('Pagamento agendado!')}>
          <p>{tr('Vence em {d}. Veja em “Lançamentos futuros”.', { d: formatarData(agendada) })}</p>
        </Alerta>
      )}
      {resultado && (
        <Alerta tipo="sucesso" titulo={tr('Conta paga!')}>
          <p className="numero-grande">{formatarMoeda(resultado.valor)}</p>
        </Alerta>
      )}
    </section>
  );
}
