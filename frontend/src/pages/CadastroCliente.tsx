import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { clientesApi } from '../api/servicos';
import { Alerta, AlertaErro } from '../components/Alerta';
import { Campo } from '../components/Campo';
import { useAcao } from '../hooks/useAcao';
import { formatarData, mascaraCpfDigitacao, mascararCpfLgpd, soDigitos } from '../utils/formatacao';
import { validarCliente, type CampoCliente, type Erros } from '../utils/validacao';

const vazio: Record<CampoCliente, string> = { nome: '', cpf: '', email: '', dataNascimento: '' };

export function CadastroCliente() {
  const [form, setForm] = useState(vazio);
  const [erros, setErros] = useState<Erros<CampoCliente>>({});
  const { executar, carregando, erro, resultado, limpar } = useAcao(clientesApi.cadastrar);
  const navegar = useNavigate();

  const alterar = (campo: CampoCliente, valor: string) => {
    setForm((f) => ({ ...f, [campo]: campo === 'cpf' ? mascaraCpfDigitacao(valor) : valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    limpar();
    const encontrados = validarCliente(form);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    const cliente = await executar({
      nome: form.nome.trim(),
      cpf: soDigitos(form.cpf), // a API recebe só os 11 números
      email: form.email.trim().toLowerCase(),
      dataNascimento: form.dataNascimento,
    });
    if (cliente) setForm(vazio);
  };

  return (
    <section aria-labelledby="titulo-cliente">
      <h1 id="titulo-cliente">Cadastrar cliente</h1>
      <form className="formulario" onSubmit={enviar} noValidate>
        <Campo rotulo="Nome completo" value={form.nome} onChange={(e) => alterar('nome', e.target.value)} erro={erros.nome} autoComplete="name" maxLength={120} />
        <Campo rotulo="CPF" value={form.cpf} onChange={(e) => alterar('cpf', e.target.value)} erro={erros.cpf} inputMode="numeric" placeholder="000.000.000-00" autoComplete="off" />
        <Campo rotulo="E-mail" type="email" value={form.email} onChange={(e) => alterar('email', e.target.value)} erro={erros.email} autoComplete="email" maxLength={120} />
        <Campo rotulo="Data de nascimento" type="date" value={form.dataNascimento} onChange={(e) => alterar('dataNascimento', e.target.value)} erro={erros.dataNascimento} ajuda="É preciso ter 18 anos ou mais." />
        <button className="botao" type="submit" disabled={carregando}>
          {carregando ? 'Cadastrando…' : 'Cadastrar'}
        </button>
      </form>

      {erro && <AlertaErro erro={erro} />}
      {resultado && (
        <Alerta tipo="sucesso" titulo="Cliente cadastrada!">
          <p>
            {resultado.nome} · CPF {mascararCpfLgpd(resultado.cpf)} · nascida em {formatarData(resultado.dataNascimento)}
          </p>
          <button type="button" className="botao botao--secundario" onClick={() => navegar(`/contas/nova?cliente=${resultado.id}`)}>
            Abrir conta para ela
          </button>
        </Alerta>
      )}
    </section>
  );
}
