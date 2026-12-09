import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Cliente, TipoConta } from '../api/types';
import { clientesApi, contasApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { Campo, CampoSelecao } from '../components/Campo';
import { AGENCIA_PADRAO, TIPO_POUPANCA } from '../config';
import { useAcao } from '../hooks/useAcao';
import { useContasSalvas } from '../hooks/useContasSalvas';
import { mascararCpfLgpd, nomeTipoConta } from '../utils/formatacao';

export function AberturaConta() {
  const [parametros] = useSearchParams();
  const [clientes, setClientes] = useState<Cliente[] | null>(null);
  const [clienteId, setClienteId] = useState(parametros.get('cliente') ?? '');
  const [agencia, setAgencia] = useState(AGENCIA_PADRAO);
  const [tipo, setTipo] = useState<TipoConta>('CORRENTE');
  const [erroCliente, setErroCliente] = useState<string>();
  const { adicionar } = useContasSalvas();
  const { executar, carregando, erro, resultado } = useAcao(contasApi.abrir);

  useEffect(() => {
    clientesApi
      .listar()
      .then((lista) => {
        setClientes(lista);
        setClienteId((atual) => atual || (lista.length ? String(lista[lista.length - 1]?.id) : ''));
      })
      .catch(() => setClientes([]));
  }, []);

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!clienteId) {
      setErroCliente('Selecione a cliente titular.');
      return;
    }
    const conta = await executar({ clienteId: Number(clienteId), agencia: agencia.trim(), tipoConta: tipo });
    if (conta) adicionar(conta);
  };

  return (
    <section aria-labelledby="titulo-conta">
      <h1 id="titulo-conta">Abrir conta</h1>
      <form className="formulario" onSubmit={enviar} noValidate>
        <CampoSelecao rotulo="Cliente titular" value={clienteId} onChange={(e) => { setClienteId(e.target.value); setErroCliente(undefined); }} erro={erroCliente} disabled={!clientes}>
          {!clientes && <option value="">Carregando…</option>}
          {clientes?.length === 0 && <option value="">Nenhuma cliente cadastrada</option>}
          {clientes?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome} · CPF {mascararCpfLgpd(c.cpf)}
            </option>
          ))}
        </CampoSelecao>
        <Campo rotulo="Agência" value={agencia} onChange={(e) => setAgencia(e.target.value)} inputMode="numeric" maxLength={4} />
        <fieldset className="opcoes">
          <legend>Tipo de conta</legend>
          <label className="opcoes__item">
            <input type="radio" name="tipo" checked={tipo === 'CORRENTE'} onChange={() => setTipo('CORRENTE')} /> Corrente
          </label>
          <label className="opcoes__item">
            <input type="radio" name="tipo" checked={tipo === TIPO_POUPANCA} onChange={() => setTipo(TIPO_POUPANCA)} /> Poupança
          </label>
        </fieldset>
        <button className="botao" type="submit" disabled={carregando}>
          {carregando ? 'Abrindo…' : 'Abrir conta'}
        </button>
      </form>

      {erro && <AlertaErro erro={erro} />}
      {resultado && (
        <Alerta tipo="sucesso" titulo="Conta aberta!">
          <p>Número da conta</p>
          <p className="numero-grande">{resultado.numeroConta}</p>
          <p>
            Agência {resultado.agencia} · {nomeTipoConta(resultado.tipoConta)} · Titular: {resultado.cliente?.nome}
          </p>
        </Alerta>
      )}
    </section>
  );
}
