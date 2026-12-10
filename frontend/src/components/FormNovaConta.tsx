import { useCallback, useRef, useState, type FormEvent } from 'react';
import type { Cliente, Conta, TipoConta } from '../api/types';
import { clientesApi, contasApi } from '../api/servicos';
import { guardarSenha, SENHA_MINIMA } from '../auth/senhas';
import { AGENCIA_PADRAO, TIPO_POUPANCA } from '../config';
import { useAcao } from '../hooks/useAcao';
import { formatarDataHora, mascaraCpfDigitacao, mascararCpfLgpd, nomeTipoConta, soDigitos } from '../utils/formatacao';
import { validarCliente, type CampoCliente, type Erros } from '../utils/validacao';
import { Alerta, AlertaErro } from './Alerta';
import { Campo } from './Campo';
import { tr } from '../i18n';

type CampoForm = CampoCliente | 'senha' | 'confirmar';
const vazio: Record<CampoForm, string> = { nome: '', cpf: '', email: '', dataNascimento: '', senha: '', confirmar: '' };

interface Props {
  /** "cliente": tela de login (mostra a conta criada e o botão para entrar). "atendente": cadastro feito no balcão. */
  modo: 'cliente' | 'atendente';
  aoEntrar?: (cpf: string) => void | Promise<void>;
}

/** Cadastra a cliente e abre a conta numa tacada só; depois mostra a conta criada. */
export function FormNovaConta({ modo, aoEntrar }: Props) {
  const [form, setForm] = useState(vazio);
  const [tipo, setTipo] = useState<TipoConta>('CORRENTE');
  const [erros, setErros] = useState<Erros<CampoForm>>({});
  const [clienteJaCriada, setClienteJaCriada] = useState<Cliente | null>(null);
  const [criada, setCriada] = useState<{ cliente: Cliente; conta: Conta } | null>(null);
  const [entrando, setEntrando] = useState(false);
  const clienteRef = useRef<Cliente | null>(null);
  const senhaRef = useRef('');

  // Se o cadastro deu certo e a conta falhou, a próxima tentativa reaproveita a cliente (não duplica o CPF).
  const registrar = useCallback(async (dados: { cliente: Parameters<typeof clientesApi.cadastrar>[0]; tipo: TipoConta }) => {
    if (!clienteRef.current) {
      clienteRef.current = await clientesApi.cadastrar(dados.cliente);
      await guardarSenha(soDigitos(clienteRef.current.cpf), senhaRef.current);
      setClienteJaCriada(clienteRef.current);
    }
    const cliente = clienteRef.current;
    const conta = await contasApi.abrir({ clienteId: cliente.id, agencia: AGENCIA_PADRAO, tipoConta: dados.tipo });
    return { cliente, conta };
  }, []);

  const { executar, carregando, erro, limpar } = useAcao(registrar);

  const alterar = (campo: CampoForm, valor: string) => {
    setForm((f) => ({ ...f, [campo]: campo === 'cpf' ? mascaraCpfDigitacao(valor) : valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    limpar();
    const encontrados: Erros<CampoForm> = validarCliente(form);
    if (form.senha.length < SENHA_MINIMA) encontrados.senha = tr('A senha precisa ter pelo menos {n} caracteres.', { n: SENHA_MINIMA });
    if (form.confirmar !== form.senha) encontrados.confirmar = tr('As senhas não são iguais.');
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    senhaRef.current = form.senha;
    const feito = await executar({
      cliente: {
        nome: form.nome.trim(),
        cpf: soDigitos(form.cpf), // a API recebe só os 11 números
        email: form.email.trim().toLowerCase(),
        dataNascimento: form.dataNascimento,
      },
      tipo,
    });
    if (feito) {
      setCriada(feito);
      clienteRef.current = null;
      senhaRef.current = '';
      setClienteJaCriada(null);
      setForm(vazio);
    }
  };

  const entrar = async () => {
    if (!criada || !aoEntrar) return;
    setEntrando(true);
    await aoEntrar(criada.cliente.cpf);
    setEntrando(false);
  };

  const rotuloSenha = modo === 'atendente' ? tr('Senha provisória da cliente') : tr('Crie uma senha');

  return (
    <div>
      {criada && (
        <Alerta tipo="sucesso" titulo={tr('Conta criada com sucesso!')}>
          <dl className="conta-criada">
            <div><dt>{tr('Titular')}</dt><dd>{criada.cliente.nome}</dd></div>
            <div><dt>CPF</dt><dd>{mascararCpfLgpd(criada.cliente.cpf)}</dd></div>
            <div><dt>{tr('Agência')}</dt><dd>{criada.conta.agencia}</dd></div>
            <div><dt>{tr('Conta')}</dt><dd className="conta-criada__numero">{criada.conta.numeroConta}</dd></div>
            <div><dt>{tr('Tipo')}</dt><dd>{nomeTipoConta(criada.conta.tipoConta)}</dd></div>
            <div><dt>{tr('Aberta em')}</dt><dd>{formatarDataHora(criada.conta.dataAbertura)}</dd></div>
          </dl>
          {modo === 'cliente' && (
            <button type="button" className="botao" onClick={() => void entrar()} disabled={entrando}>
              {entrando ? tr('Entrando…') : tr('Entrar no banco')}
            </button>
          )}
        </Alerta>
      )}

      {!(criada && modo === 'cliente') && (
      <form className="formulario formulario--simples" onSubmit={enviar} noValidate>
        <Campo rotulo={tr('Nome completo')} value={form.nome} onChange={(e) => alterar('nome', e.target.value)} erro={erros.nome} autoComplete="off" maxLength={120} />
        <Campo rotulo="CPF" value={form.cpf} onChange={(e) => alterar('cpf', e.target.value)} erro={erros.cpf} inputMode="numeric" placeholder="000.000.000-00" autoComplete="off" />
        <Campo rotulo={tr('E-mail')} type="email" value={form.email} onChange={(e) => alterar('email', e.target.value)} erro={erros.email} autoComplete="off" maxLength={120} />
        <Campo rotulo={tr('Data de nascimento')} type="date" value={form.dataNascimento} onChange={(e) => alterar('dataNascimento', e.target.value)} erro={erros.dataNascimento} ajuda={tr('É preciso ter 18 anos ou mais.')} />
        <Campo rotulo={rotuloSenha} type="password" value={form.senha} onChange={(e) => alterar('senha', e.target.value)} erro={erros.senha} autoComplete="new-password" ajuda={tr('Mínimo de {n} caracteres.', { n: SENHA_MINIMA })} />
        <Campo rotulo={tr('Repita a senha')} type="password" value={form.confirmar} onChange={(e) => alterar('confirmar', e.target.value)} erro={erros.confirmar} autoComplete="new-password" />
        <fieldset className="opcoes">
          <legend>{tr('Qual conta você quer abrir? (agência {a})', { a: AGENCIA_PADRAO })}</legend>
          <label className="opcoes__item">
            <input type="radio" name="tipo" checked={tipo === 'CORRENTE'} onChange={() => setTipo('CORRENTE')} /> {tr('Conta corrente')}
          </label>
          <label className="opcoes__item">
            <input type="radio" name="tipo" checked={tipo === TIPO_POUPANCA} onChange={() => setTipo(TIPO_POUPANCA)} /> {tr('Conta poupança')}
          </label>
        </fieldset>
        <button className="botao" type="submit" disabled={carregando}>
          {carregando ? tr('Criando…') : tr('Criar conta')}
        </button>
      </form>
      )}

      {erro && clienteJaCriada && (
        <Alerta tipo="info" titulo={tr('A cliente já foi cadastrada')}>
          <p>{tr('Só faltou abrir a conta. Clique no botão de novo para tentar outra vez.')}</p>
        </Alerta>
      )}
      {erro && <AlertaErro erro={erro} />}
    </div>
  );
}
