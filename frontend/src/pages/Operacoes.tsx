import { useState, type FormEvent } from 'react';
import type { TipoTransacao } from '../api/types';
import { transacoesApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { Campo } from '../components/Campo';
import { useAcao } from '../hooks/useAcao';
import { useContasSalvas } from '../hooks/useContasSalvas';
import { formatarDataHora, formatarMoeda, lerValorMonetario, nomeTipoTransacao, soDigitos } from '../utils/formatacao';
import { numeroContaValido, validarValor } from '../utils/validacao';

const tipos: { tipo: TipoTransacao; rotulo: string; acao: string }[] = [
  { tipo: 'DEPOSITO', rotulo: 'Depósito', acao: 'Depositar' },
  { tipo: 'SAQUE', rotulo: 'Saque', acao: 'Sacar' },
  { tipo: 'TRANSFERENCIA', rotulo: 'Transferência', acao: 'Transferir' },
];

const titulosSucesso: Record<TipoTransacao, string> = {
  DEPOSITO: 'Depósito concluído!',
  SAQUE: 'Saque concluído!',
  TRANSFERENCIA: 'Transferência concluída!',
};

type CampoOp = 'origem' | 'destino' | 'valor';

export function Operacoes() {
  const [tipo, setTipo] = useState<TipoTransacao>('DEPOSITO');
  const [origem, setOrigem] = useState('');
  const [destino, setDestino] = useState('');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erros, setErros] = useState<Partial<Record<CampoOp, string>>>({});
  const { contas } = useContasSalvas();
  const { executar, carregando, erro, resultado, limpar } = useAcao(transacoesApi.processar);

  const usaOrigem = tipo !== 'DEPOSITO';
  const usaDestino = tipo !== 'SAQUE';
  const acao = tipos.find((t) => t.tipo === tipo)?.acao ?? 'Confirmar';

  const trocarTipo = (novo: TipoTransacao) => {
    setTipo(novo);
    setErros({});
    limpar();
  };

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    limpar();
    const encontrados: Partial<Record<CampoOp, string>> = {};
    if (usaOrigem && !numeroContaValido(origem)) encontrados.origem = 'Informe o número da conta com 6 dígitos.';
    if (usaDestino && !numeroContaValido(destino)) encontrados.destino = 'Informe o número da conta com 6 dígitos.';
    if (tipo === 'TRANSFERENCIA' && origem && origem === destino) encontrados.destino = 'A conta de destino deve ser diferente da origem.';
    const problemaValor = validarValor(valor);
    if (problemaValor) encontrados.valor = problemaValor;
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const ok = await executar({
      tipo,
      valor: lerValorMonetario(valor) as number,
      descricao: descricao.trim() || null,
      contaOrigem: usaOrigem ? soDigitos(origem) : null,
      contaDestino: usaDestino ? soDigitos(destino) : null,
    });
    if (ok) {
      setValor('');
      setDescricao('');
    }
  };

  return (
    <section aria-labelledby="titulo-operacoes">
      <h1 id="titulo-operacoes">Operações</h1>
      <div className="segmentos" role="tablist" aria-label="Tipo de operação">
        {tipos.map((t) => (
          <button key={t.tipo} type="button" role="tab" aria-selected={tipo === t.tipo} className={`segmentos__item${tipo === t.tipo ? ' segmentos__item--ativo' : ''}`} onClick={() => trocarTipo(t.tipo)}>
            {t.rotulo}
          </button>
        ))}
      </div>

      <form className="formulario" onSubmit={enviar} noValidate>
        {usaOrigem && (
          <Campo rotulo="Conta de origem" value={origem} onChange={(e) => { setOrigem(soDigitos(e.target.value).slice(0, 6)); setErros((x) => ({ ...x, origem: undefined })); }} erro={erros.origem} inputMode="numeric" placeholder="6 dígitos" list="contas-salvas" autoComplete="off" />
        )}
        {usaDestino && (
          <Campo rotulo="Conta de destino" value={destino} onChange={(e) => { setDestino(soDigitos(e.target.value).slice(0, 6)); setErros((x) => ({ ...x, destino: undefined })); }} erro={erros.destino} inputMode="numeric" placeholder="6 dígitos" list="contas-salvas" autoComplete="off" />
        )}
        <datalist id="contas-salvas">
          {contas.map((c) => (
            <option key={c.id} value={c.numeroConta}>
              {c.titular}
            </option>
          ))}
        </datalist>
        <Campo rotulo="Valor (R$)" value={valor} onChange={(e) => { setValor(e.target.value); setErros((x) => ({ ...x, valor: undefined })); }} erro={erros.valor} inputMode="decimal" placeholder="0,00" />
        <Campo rotulo="Descrição (opcional)" value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={140} placeholder="Ex.: aluguel" />
        <button className="botao" type="submit" disabled={carregando}>
          {carregando ? 'Processando…' : acao}
        </button>
      </form>

      {erro && <AlertaErro erro={erro} />}
      {resultado && (
        <Alerta tipo="sucesso" titulo={titulosSucesso[resultado.tipo] ?? 'Operação concluída!'}>
          <p className="numero-grande">{formatarMoeda(resultado.valor)}</p>
          <p>
            {nomeTipoTransacao[resultado.tipo]}
            {resultado.contaOrigem && ` · origem ${resultado.contaOrigem}`}
            {resultado.contaDestino && ` · destino ${resultado.contaDestino}`} · {formatarDataHora(resultado.dataHora)}
          </p>
        </Alerta>
      )}
    </section>
  );
}
