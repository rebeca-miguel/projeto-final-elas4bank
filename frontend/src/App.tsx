import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AberturaConta } from './pages/AberturaConta';
import { CadastroCliente } from './pages/CadastroCliente';
import { Eva } from './pages/Eva';
import { Extrato } from './pages/Extrato';
import { Inicio } from './pages/Inicio';
import { NaoEncontrada } from './pages/NaoEncontrada';
import { Operacoes } from './pages/Operacoes';

// HashRouter (endereços como /#/extrato): o Spring serve só arquivos estáticos e não conhece as rotas do React.
// Com o "#", atualizar a página em qualquer tela continua funcionando sem configuração extra no back-end.
export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="clientes/novo" element={<CadastroCliente />} />
          <Route path="contas/nova" element={<AberturaConta />} />
          <Route path="operacoes" element={<Operacoes />} />
          <Route path="extrato" element={<Extrato />} />
          <Route path="eva" element={<Eva />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
