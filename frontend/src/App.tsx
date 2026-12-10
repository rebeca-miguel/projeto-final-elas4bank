import { HashRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { IdiomaProvider, Remontavel } from './i18n';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Layout } from './components/Layout';
import { Cartao } from './pages/Cartao';
import { CartaoExtrato } from './pages/CartaoExtrato';
import { CadastroClienteConta } from './pages/CadastroClienteConta';
import { CelularSeguro } from './pages/CelularSeguro';
import { DicasSeguranca } from './pages/DicasSeguranca';
import { Configuracao } from './pages/Configuracao';
import { ContasCriadas } from './pages/ContasCriadas';
import { Deposito } from './pages/Deposito';
import { Extrato } from './pages/Extrato';
import { Inicio } from './pages/Inicio';
import { Lancamentos } from './pages/Lancamentos';
import { Login } from './pages/Login';
import { LoginAtendente } from './pages/LoginAtendente';
import { ListaNegra } from './pages/ListaNegra';
import { OperacoesAtendente } from './pages/OperacoesAtendente';
import { NaoEncontrada } from './pages/NaoEncontrada';
import { PagamentoConta } from './pages/PagamentoConta';
import { Servicos } from './pages/Servicos';
import { Transferir } from './pages/Transferir';

function ExigeLogin() {
  const { sessao } = useAuth();
  return sessao ? <Outlet /> : <Navigate to="/entrar" replace />;
}

// Telas de cada perfil: a atendente não vê as da cliente e vice-versa.
function SoAtendente() {
  const { sessao } = useAuth();
  return sessao?.papel === 'atendente' ? <Outlet /> : <Navigate to="/" replace />;
}

function SoCliente() {
  const { sessao } = useAuth();
  return sessao?.papel === 'cliente' ? <Outlet /> : <Navigate to="/" replace />;
}

// A primeira tela depende de quem entrou.
function Primeira() {
  const { sessao } = useAuth();
  return <Navigate to={sessao?.papel === 'atendente' ? '/operacoes' : '/inicio'} replace />;
}

// HashRouter (endereços como /#/extrato): o Spring serve só arquivos estáticos e não conhece as rotas do React.
// Com o "#", atualizar a página em qualquer tela continua funcionando sem configuração extra no back-end.
export function App() {
  return (
    <IdiomaProvider>
    <AuthProvider>
      <Remontavel>
      <HashRouter>
        <Routes>
          <Route path="entrar" element={<Login />} />
          <Route path="atendimento" element={<LoginAtendente />} />
          <Route element={<ExigeLogin />}>
            <Route element={<Layout />}>
              <Route index element={<Primeira />} />
              <Route element={<SoAtendente />}>
                <Route path="operacoes" element={<OperacoesAtendente />} />
                <Route path="lista-negra" element={<ListaNegra />} />
                <Route path="contas" element={<ContasCriadas />} />
                <Route path="clientes/novo" element={<CadastroClienteConta />} />
              </Route>
              <Route element={<SoCliente />}>
                <Route path="inicio" element={<Inicio />} />
                <Route path="extrato" element={<Extrato />} />
                <Route path="transferencias" element={<Navigate to="/transferencias/pix" replace />} />
                <Route path="transferencias/pix" element={<Transferir modalidade="PIX" />} />
                <Route path="transferencias/ted" element={<Transferir modalidade="TED" />} />
                <Route path="deposito" element={<Deposito />} />
                <Route path="cartao" element={<Cartao />} />
                <Route path="cartao/extrato" element={<CartaoExtrato />} />
                <Route path="lancamentos" element={<Lancamentos />} />
                <Route path="pagamento" element={<PagamentoConta />} />
                <Route path="servicos" element={<Servicos />} />
                <Route path="seguranca" element={<Navigate to="/dicas-de-seguranca" replace />} />
                <Route path="dicas-de-seguranca" element={<DicasSeguranca />} />
                <Route path="celular-seguro" element={<CelularSeguro />} />
                <Route path="configuracao" element={<Configuracao />} />
              </Route>
              <Route path="*" element={<NaoEncontrada />} />
            </Route>
          </Route>
        </Routes>
      </HashRouter>
      </Remontavel>
    </AuthProvider>
    </IdiomaProvider>
  );
}
