import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { clientesApi, contasApi } from '../api/servicos';
import { definirContasSalvas, type ContaSalva } from '../hooks/useContasSalvas';
import { nomeResumido, soDigitos } from '../utils/formatacao';
import { conferirSenha } from './senhas';
import { tr } from '../i18n';

/**
 * LOGIN DE DEMONSTRAÇÃO (só no navegador).
 * - Atendente: usuário e senha fixos abaixo.
 * - Cliente: CPF (conferido com o cadastro em GET /clientes) + senha (guardada só neste navegador, ver senhas.ts).
 * Não é segurança de verdade: o back-end ainda não valida quem chama a API.
 * Em produção isso seria Spring Security + senha com hash + token (JWT).
 */
export const USUARIO_ATENDENTE = 'atendente';
export const SENHA_ATENDENTE = 'elas4bank';

export type Papel = 'atendente' | 'cliente';

export interface Sessao {
  papel: Papel;
  nome: string;
  clienteId?: number;
}

interface Auth {
  sessao: Sessao | null;
  entrarAtendente: (usuario: string, senha: string) => Promise<string | null>;
  entrarCliente: (cpf: string, senha: string) => Promise<string | null>;
  entrarAposCadastro: (cpf: string) => Promise<string | null>;
  sair: () => void;
}

const CHAVE = 'elas4bank.sessao';
const Contexto = createContext<Auth | null>(null);

function lerSessao(): Sessao | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null');
    if (s && (s.papel === 'atendente' || s.papel === 'cliente') && typeof s.nome === 'string') return s;
  } catch {
    /* sessão corrompida: começa deslogada */
  }
  return null;
}

function guardar(s: Sessao | null) {
  try {
    if (s) sessionStorage.setItem(CHAVE, JSON.stringify(s));
    else sessionStorage.removeItem(CHAVE);
    sessionStorage.removeItem('elas4bank.conta-ativa');
  } catch {
    /* sem armazenamento: a sessão vale só enquanto a página estiver aberta */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(lerSessao);

  const abrir = useCallback((s: Sessao) => {
    guardar(s);
    setSessao(s);
  }, []);

  const entrarAtendente = useCallback(
    async (usuario: string, senha: string) => {
      if (usuario.trim().toLowerCase() !== USUARIO_ATENDENTE || senha !== SENHA_ATENDENTE) return tr('Usuário ou senha incorretos.');
      definirContasSalvas([]); // a atendente vê as contas direto da API, na tela "Contas criadas"
      abrir({ papel: 'atendente', nome: 'Atendente' });
      return null;
    },
    [abrir],
  );

  // Abre a sessão da cliente (a senha já foi conferida, ou a conta acabou de ser criada).
  const abrirComoCliente = useCallback(
    async (cpf: string) => {
      let clientes;
      try {
        clientes = await clientesApi.listar();
      } catch {
        return tr('Não consegui falar com o servidor. Confira se o back-end está ligado.');
      }
      const achada = clientes.find((c) => soDigitos(c.cpf) === soDigitos(cpf));
      if (!achada) return tr('CPF ou senha incorretos.');
      try {
        const contas = await contasApi.listar();
        definirContasSalvas(contas.filter((c) => c.clienteId === achada.id).map(paraContaSalva));
      } catch {
        definirContasSalvas([]);
      }
      abrir({ papel: 'cliente', nome: achada.nome, clienteId: achada.id });
      return null;
    },
    [abrir],
  );

  const entrarCliente = useCallback(
    async (cpf: string, senha: string) => {
      const digitos = soDigitos(cpf);
      const resultado = await conferirSenha(digitos, senha);
      if (resultado === 'sem-senha') return tr('Este CPF não tem senha neste navegador. Procure uma atendente.');
      if (resultado === 'errada') return tr('CPF ou senha incorretos.');
      return abrirComoCliente(digitos);
    },
    [abrirComoCliente],
  );

  const entrarAposCadastro = useCallback((cpf: string) => abrirComoCliente(soDigitos(cpf)), [abrirComoCliente]);

  const sair = useCallback(() => {
    guardar(null);
    definirContasSalvas([]);
    setSessao(null);
  }, []);

  const valor = useMemo(() => ({ sessao, entrarAtendente, entrarCliente, entrarAposCadastro, sair }), [sessao, entrarAtendente, entrarCliente, entrarAposCadastro, sair]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth(): Auth {
  const c = useContext(Contexto);
  if (!c) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return c;
}

const paraContaSalva = (c: { id: number; numeroConta: string; agencia: string; tipoConta: ContaSalva['tipoConta']; nomeCliente: string }): ContaSalva => ({
  id: c.id,
  numeroConta: c.numeroConta,
  agencia: c.agencia,
  tipoConta: c.tipoConta,
  titular: nomeResumido(c.nomeCliente ?? ''),
});
