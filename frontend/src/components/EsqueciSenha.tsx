import { useState, type FormEvent } from 'react';
import { clientesApi } from '../api/servicos';
import type { Cliente } from '../api/types';
import { guardarSenha, SENHA_MINIMA } from '../auth/senhas';
import { tr } from '../i18n';
import { mascaraCpfDigitacao, mascararCpfLgpd, soDigitos } from '../utils/formatacao';
import { Alerta } from './Alerta';
import { Campo } from './Campo';
import { ValidacaoToken } from './ValidacaoToken';

type Passo = 'cpf' | 'codigo' | 'nova' | 'pronto';

/** Esqueci a senha: confere o CPF, confirma com código (SMS no celular seguro ou e-mail cadastrado) e cria uma senha nova. */
export function EsqueciSenha({ aoVoltar }: { aoVoltar: () => void }) {
  const [passo, setPasso] = useState<Passo>('cpf');
  const [cpf, setCpf] = useState('');
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const procurar = async (ev: FormEvent) => {
    ev.preventDefault();
    setErro(null);
    if (soDigitos(cpf).length !== 11) return setErro(tr('Preencha o CPF com 11 números.'));
    setCarregando(true);
    try {
      const todos = await clientesApi.listar();
      const achado = todos.find((c) => soDigitos(c.cpf) === soDigitos(cpf));
      if (!achado) setErro(tr('Não encontramos esse CPF. Confira os números ou procure uma atendente.'));
      else {
        setCliente(achado);
        setPasso('codigo');
      }
    } catch {
      setErro(tr('Não consegui falar com o servidor. Confira se o back-end está ligado.'));
    } finally {
      setCarregando(false);
    }
  };

  const salvar = async (ev: FormEvent) => {
    ev.preventDefault();
    setErro(null);
    if (senha.length < SENHA_MINIMA) return setErro(tr('A senha precisa ter pelo menos {n} caracteres.', { n: SENHA_MINIMA }));
    if (senha !== confirmar) return setErro(tr('As senhas não são iguais.'));
    if (!cliente) return;
    await guardarSenha(soDigitos(cliente.cpf), senha);
    setPasso('pronto');
  };

  return (
    <div>
      <h2 className="login__subtitulo">{tr('Esqueci a senha')}</h2>

      {passo === 'cpf' && (
        <form className="login__form" onSubmit={procurar} noValidate>
          <p className="ajuda">{tr('Digite seu CPF. Vamos enviar um código de segurança para confirmar que é você.')}</p>
          <Campo rotulo="CPF" value={cpf} onChange={(e) => setCpf(mascaraCpfDigitacao(e.target.value))} inputMode="numeric" placeholder="000.000.000-00" autoComplete="username" />
          {erro && <p className="login__erro" role="alert">{erro}</p>}
          <button className="botao" type="submit" disabled={carregando}>{carregando ? tr('Procurando…') : tr('Continuar')}</button>
        </form>
      )}

      {passo === 'codigo' && cliente && (
        <ValidacaoToken
          clienteId={cliente.id}
          email={cliente.email}
          resumo={tr('Criar uma nova senha para o CPF {c}', { c: mascararCpfLgpd(cliente.cpf) })}
          aoConfirmar={() => setPasso('nova')}
          aoCancelar={aoVoltar}
        />
      )}

      {passo === 'nova' && (
        <form className="login__form" onSubmit={(e) => void salvar(e)} noValidate>
          <Campo rotulo={tr('Nova senha')} type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" ajuda={tr('Mínimo de {n} caracteres.', { n: SENHA_MINIMA })} />
          <Campo rotulo={tr('Repita a senha')} type="password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} autoComplete="new-password" />
          {erro && <p className="login__erro" role="alert">{erro}</p>}
          <button className="botao" type="submit">{tr('Salvar nova senha')}</button>
        </form>
      )}

      {passo === 'pronto' && (
        <Alerta tipo="sucesso" titulo={tr('Senha alterada!')}>
          <p>{tr('Agora é só entrar com o CPF e a nova senha.')}</p>
          <button type="button" className="botao" onClick={aoVoltar}>{tr('Voltar para entrar')}</button>
        </Alerta>
      )}

      {passo !== 'pronto' && (
        <p className="login__demo">
          <button type="button" className="login__link login__link--botao" onClick={aoVoltar}>{tr('Voltar para entrar')}</button>
        </p>
      )}
    </div>
  );
}
