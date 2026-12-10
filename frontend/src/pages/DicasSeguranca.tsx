import { Link } from 'react-router-dom';
import { IconShieldCheck } from '@tabler/icons-react';
import { tr } from '../i18n';

const DICAS = [
  'O Elas4Bank nunca pede senha, código de verificação ou dados do cartão por mensagem ou telefone.',
  'O código (token) é só seu. Não passe para ninguém, nem para quem diz ser do banco.',
  'Desconfie de pressa: golpistas dizem que é urgente para você não pensar.',
  'Antes de enviar um Pix ou TED, confira o número da conta de destino.',
  'Toda transferência passa pelo antifraude, que bloqueia operações com cara de golpe.',
  'Cadastre um celular seguro para receber os códigos por SMS.',
  'Em computador de outra pessoa, use "Sair" quando terminar.',
  'Desconfiou de algo? Troque a senha em "Esqueci a senha" e fale com a Eva ou com uma atendente.',
];

/** Dicas de segurança (menu Segurança). */
export function DicasSeguranca() {
  return (
    <section aria-labelledby="titulo-dicas">
      <h1 id="titulo-dicas">{tr('Dicas de segurança')}</h1>
      <ul className="dicas">
        {DICAS.map((d) => (
          <li key={d}>
            <IconShieldCheck size={22} stroke={1.5} aria-hidden="true" />
            <span>{tr(d)}</span>
          </li>
        ))}
      </ul>
      <p className="ajuda">
        {tr('Quer cadastrar o celular que recebe os códigos?')} <Link to="/celular-seguro">{tr('Celular seguro')}</Link>
      </p>
    </section>
  );
}
