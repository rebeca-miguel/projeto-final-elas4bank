import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError } from '../api/http';
import { evaApi } from '../api/servicos';
import { tr } from '../i18n';

interface Mensagem {
  id: number;
  autor: 'eva' | 'cliente' | 'aviso';
  texto: string;
}

const CHAVE_SESSAO = 'elas4bank.sessao-eva';

function obterSessao(): string {
  try {
    const existente = sessionStorage.getItem(CHAVE_SESSAO);
    if (existente) return existente;
    const nova = crypto.randomUUID();
    sessionStorage.setItem(CHAVE_SESSAO, nova);
    return nova;
  } catch {
    return crypto.randomUUID();
  }
}

/** A Eva responde em Markdown simples; aqui tiramos os asteriscos de negrito para exibir como texto puro (sem HTML). */
const limparMarkdown = (texto: string): string => texto.replace(/\*\*(.+?)\*\*/g, '$1');

export function Eva({ compacto = false }: { compacto?: boolean }) {
  const sessao = useRef(obterSessao());
  const proximoId = useRef(1);
  const fim = useRef<HTMLDivElement>(null);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensagens, setMensagens] = useState<Mensagem[]>([
    { id: 0, autor: 'eva', texto: tr('Oi! Eu sou a Eva, a assistente virtual do Elas4Bank. Posso tirar dúvidas sobre o banco e ajudar você a reconhecer golpes. Como posso ajudar?') },
  ]);

  useEffect(() => {
    fim.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [mensagens]);

  const adicionar = (autor: Mensagem['autor'], conteudo: string) =>
    setMensagens((m) => [...m, { id: proximoId.current++, autor, texto: conteudo }]);

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    const mensagem = texto.trim();
    if (!mensagem || enviando) return;
    adicionar('cliente', mensagem);
    setTexto('');
    setEnviando(true);
    try {
      const r = await evaApi.perguntar({ conversa: sessao.current, texto: mensagem });
      adicionar('eva', r?.texto ? limparMarkdown(r.texto) : tr('Não entendi a resposta do servidor.'));
    } catch (e) {
      const indisponivel = e instanceof ApiError && [0, 404, 405].includes(e.httpStatus);
      adicionar('aviso', indisponivel ? tr('A Eva não está disponível no servidor agora.') : tr('A Eva não conseguiu responder agora. Confira se a chave GROQ_API_KEY está configurada no servidor e tente de novo.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section aria-labelledby="titulo-eva" className={compacto ? 'eva--compacta' : undefined}>
      {compacto ? <h2 id="titulo-eva" className="sr-only">{tr('Eva, a assistente do Elas4Bank')}</h2> : <h1 id="titulo-eva">{tr('Eva, a assistente do Elas4Bank')}</h1>}
      <p className="ajuda">{tr('A Eva nunca pede senha, código de verificação ou dados do cartão. Se alguém pedir, é golpe.')}</p>
      <div className="chat">
        <div className="chat__mensagens" role="log" aria-live="polite" aria-label={tr('Conversa com a Eva')}>
          {mensagens.map((m) => (
            <p key={m.id} className={`chat__msg chat__msg--${m.autor}`}>
              <span className="sr-only">{m.autor === 'cliente' ? tr('Você: ') : m.autor === 'eva' ? 'Eva: ' : tr('Aviso: ')}</span>
              {m.texto}
            </p>
          ))}
          {enviando && <p className="chat__msg chat__msg--eva chat__msg--digitando">{tr('Eva está digitando…')}</p>}
          <div ref={fim} />
        </div>
        <form className="chat__entrada" onSubmit={enviar}>
          <label htmlFor="mensagem-eva" className="sr-only">{tr('Mensagem para a Eva')}</label>
          <input id="mensagem-eva" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={tr('Digite sua mensagem…')} autoComplete="off" maxLength={500} />
          <button className="botao" type="submit" disabled={enviando || !texto.trim()}>
            {tr('Enviar')}
          </button>
        </form>
      </div>
    </section>
  );
}
