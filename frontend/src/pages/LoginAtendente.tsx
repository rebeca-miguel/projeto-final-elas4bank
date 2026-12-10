import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import '@fontsource-variable/manrope';
import { SENHA_ATENDENTE, USUARIO_ATENDENTE, useAuth } from '../auth/AuthContext';
import { BarraRecursos } from '../components/BarraRecursos';
import { Campo } from '../components/Campo';
import { tr } from '../i18n';

/** Login da atendente: tela separada da cliente. */
export function LoginAtendente() {
  const { sessao, entrarAtendente } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  if (sessao) return <Navigate to="/" replace />;

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    setErro(null);
    if (!usuario.trim() || !senha) {
      setErro(tr('Preencha o usuário e a senha.'));
      return;
    }
    setCarregando(true);
    const problema = await entrarAtendente(usuario, senha);
    setCarregando(false);
    if (problema) setErro(problema);
  };

  return (
    <main className="login login--atendente">
      <div className="login__recursos"><BarraRecursos /></div>
      <div className="login__cartao">
        <p className="login__marca" aria-label="Elas4Bank">E<b>4</b>B</p>
        <p className="login__selo">{tr('Atendimento')}</p>
        <h1>{tr('Acesso da atendente')}</h1>
        <form className="login__form" onSubmit={enviar} noValidate>
          <Campo rotulo={tr('Usuário')} value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" />
          <Campo rotulo={tr('Senha')} type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
          {erro && <p className="login__erro" role="alert">{erro}</p>}
          <button className="botao" type="submit" disabled={carregando}>
            {carregando ? tr('Entrando…') : tr('Entrar')}
          </button>
        </form>
        <p className="login__demo">
          {tr('Acesso de demonstração: usuário')} <code>{USUARIO_ATENDENTE}</code> · {tr('senha')} <code>{SENHA_ATENDENTE}</code>
          <br />
          <Link className="login__link" to="/entrar">{tr('Voltar para o login de clientes')}</Link>
        </p>
      </div>
    </main>
  );
}
