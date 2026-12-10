import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { IconShieldLock } from '@tabler/icons-react';
import '@fontsource-variable/manrope';
import { useAuth } from '../auth/AuthContext';
import { BarraRecursos } from '../components/BarraRecursos';
import { Campo } from '../components/Campo';
import { EsqueciSenha } from '../components/EsqueciSenha';
import { FormNovaConta } from '../components/FormNovaConta';
import { mascaraCpfDigitacao, soDigitos } from '../utils/formatacao';
import { tr } from '../i18n';

type Aba = 'entrar' | 'criar';

/** Login da cliente (CPF e senha) e criação de conta na mesma tela. */
export function Login() {
  const { sessao, entrarCliente, entrarAposCadastro } = useAuth();
  const [aba, setAba] = useState<Aba>('entrar');
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [esqueci, setEsqueci] = useState(false);

  if (sessao) return <Navigate to="/" replace />;

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    setErro(null);
    if (soDigitos(cpf).length !== 11 || !senha) {
      setErro(tr('Preencha o CPF com 11 números e a senha.'));
      return;
    }
    setCarregando(true);
    const problema = await entrarCliente(cpf, senha);
    setCarregando(false);
    if (problema) setErro(problema);
  };

  const trocar = (nova: Aba) => {
    setAba(nova);
    setErro(null);
  };

  const depoisDeCriar = async (cpfCriado: string) => {
    const problema = await entrarAposCadastro(cpfCriado);
    if (problema) {
      trocar('entrar');
      setErro(problema);
    }
  };

  return (
    <main className="login">
      <div className="login__recursos"><BarraRecursos /></div>
      <div className={`login__cartao${aba === 'criar' ? ' login__cartao--larga' : ''}`}>
        <p className="login__marca" aria-label="Elas4Bank">E<b>4</b>B</p>
        <h1>Elas4Bank</h1>

        {esqueci ? (
          <EsqueciSenha aoVoltar={() => setEsqueci(false)} />
        ) : (
        <>
        <div className="login__abas" role="tablist" aria-label={tr('Entrar ou criar conta')}>
          <button type="button" role="tab" aria-selected={aba === 'entrar'} className={aba === 'entrar' ? 'ativa' : ''} onClick={() => trocar('entrar')}>
            {tr('Entrar')}
          </button>
          <button type="button" role="tab" aria-selected={aba === 'criar'} className={aba === 'criar' ? 'ativa' : ''} onClick={() => trocar('criar')}>
            {tr('Criar conta')}
          </button>
        </div>

        {aba === 'entrar' ? (
          <form className="login__form" onSubmit={enviar} noValidate>
            <Campo rotulo="CPF" value={cpf} onChange={(e) => setCpf(mascaraCpfDigitacao(e.target.value))} inputMode="numeric" placeholder="000.000.000-00" autoComplete="username" />
            <Campo rotulo={tr('Senha')} type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
            {erro && <p className="login__erro" role="alert">{erro}</p>}
            <button className="botao" type="submit" disabled={carregando}>
              {carregando ? tr('Entrando…') : tr('Entrar')}
            </button>
            <button type="button" className="login__link login__link--botao" onClick={() => setEsqueci(true)}>{tr('Esqueci a senha')}</button>
          </form>
        ) : (
          <FormNovaConta modo="cliente" aoEntrar={depoisDeCriar} />
        )}

        </>
        )}

        <p className="login__demo">
          <Link className="login__link" to="/atendimento">
            <IconShieldLock size={15} stroke={1.75} aria-hidden="true" /> {tr('Acesso da atendente')}
          </Link>
        </p>
      </div>
    </main>
  );
}
