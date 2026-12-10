import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { clientesApi } from '../api/servicos';
import { tr } from '../i18n';
import { soDigitos } from '../utils/formatacao';
import { clienteIdDaSessao, gerarCodigo, lerCelular, mascararCelular, mascararEmail, MAX_TENTATIVAS, VALIDADE_MS } from '../utils/seguranca';

type Canal = 'sms' | 'email';

interface Props {
  /** O que está sendo confirmado, por exemplo "Pix de R$ 50,00 para a conta 421076". */
  resumo: string;
  aoConfirmar: () => void;
  aoCancelar: () => void;
  /** Para mudar o celular seguro: o código só pode ir para o e-mail. */
  apenasEmail?: boolean;
  /** Para quando ainda não há login (esqueci a senha): quem está pedindo o código. */
  clienteId?: number;
  email?: string;
}

/** Passo de segurança: envia um código de 6 dígitos por SMS (celular seguro) ou e-mail cadastrado e só libera a operação se for digitado certo. */
export function ValidacaoToken({ resumo, aoConfirmar, aoCancelar, apenasEmail = false, clienteId: idInformado, email: emailInformado }: Props) {
  const clienteId = idInformado ?? clienteIdDaSessao();
  const celular = clienteId === null ? null : lerCelular(clienteId);
  const [email, setEmail] = useState<string | null>(emailInformado ?? null);
  const [canal, setCanal] = useState<Canal>(celular && !apenasEmail ? 'sms' : 'email');
  const [codigo, setCodigo] = useState<{ valor: string; expira: number; canal: Canal } | null>(null);
  const [digitado, setDigitado] = useState('');
  const [tentativas, setTentativas] = useState(0);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (clienteId === null || emailInformado) return;
    clientesApi.buscar(clienteId).then((c) => setEmail(c.email)).catch(() => setEmail(null));
  }, [clienteId, emailInformado]);

  const destino = canal === 'sms' ? (celular ? mascararCelular(celular) : '') : email ? mascararEmail(email) : '';
  const podeEnviar = canal === 'sms' ? Boolean(celular) && !apenasEmail : Boolean(email);

  const enviarCodigo = () => {
    setCodigo({ valor: gerarCodigo(), expira: Date.now() + VALIDADE_MS, canal });
    setDigitado('');
    setTentativas(0);
    setErro(null);
  };

  const conferir = (ev: FormEvent) => {
    ev.preventDefault();
    if (!codigo) return;
    if (Date.now() > codigo.expira) return setErro(tr('Código expirado. Peça um novo.'));
    if (tentativas >= MAX_TENTATIVAS) return setErro(tr('Muitas tentativas. Peça um novo código.'));
    if (soDigitos(digitado) === codigo.valor) return aoConfirmar();
    const usadas = tentativas + 1;
    setTentativas(usadas);
    setErro(usadas >= MAX_TENTATIVAS ? tr('Muitas tentativas. Peça um novo código.') : tr('Código incorreto. Restam {n} tentativas.', { n: MAX_TENTATIVAS - usadas }));
  };

  return (
    <div className="token" role="dialog" aria-label={tr('Confirmação de segurança')}>
      <h2>{tr('Confirme com o código de segurança')}</h2>
      <p className="token__resumo">{resumo}</p>

      <fieldset className="opcoes">
        <legend>{tr('Onde você quer receber o código?')}</legend>
        {!apenasEmail && (
          <label className="opcoes__item">
            <input type="radio" name="canal-token" checked={canal === 'sms'} disabled={!celular || Boolean(codigo)} onChange={() => setCanal('sms')} />{' '}
            {celular ? tr('SMS no celular seguro {n}', { n: mascararCelular(celular) }) : tr('SMS (você ainda não cadastrou um celular seguro)')}
          </label>
        )}
        <label className="opcoes__item">
          <input type="radio" name="canal-token" checked={canal === 'email'} disabled={!email || Boolean(codigo)} onChange={() => setCanal('email')} />{' '}
          {email ? tr('E-mail cadastrado {n}', { n: mascararEmail(email) }) : tr('E-mail cadastrado')}
        </label>
      </fieldset>
      {!celular && !apenasEmail && (
        <p className="ajuda"><Link to="/celular-seguro">{tr('Cadastrar celular seguro')}</Link></p>
      )}

      {!codigo ? (
        <div className="token__acoes">
          <button type="button" className="botao" onClick={enviarCodigo} disabled={!podeEnviar}>{tr('Enviar código')}</button>
          <button type="button" className="botao botao--secundario" onClick={aoCancelar}>{tr('Cancelar')}</button>
        </div>
      ) : (
        <>
          <div className="token__demo" role="status">
            <strong>{tr('Demonstração')}:</strong> {tr('nenhuma mensagem real é enviada. Mensagem para {n}:', { n: destino })}
            <p>“{tr('Elas4Bank: seu código é')} <b data-testid="codigo-demo">{codigo.valor}</b>. {tr('Vale por 5 minutos. Não compartilhe com ninguém.')}”</p>
          </div>
          <form onSubmit={conferir} className="token__form" noValidate>
            <label htmlFor="codigo-token">{tr('Código de 6 dígitos')}</label>
            <input id="codigo-token" value={digitado} onChange={(e) => setDigitado(soDigitos(e.target.value).slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-invalid={Boolean(erro)} />
            {erro && <p className="login__erro" role="alert">{erro}</p>}
            <div className="token__acoes">
              <button type="submit" className="botao" disabled={digitado.length !== 6}>{tr('Confirmar')}</button>
              <button type="button" className="botao botao--secundario" onClick={enviarCodigo}>{tr('Enviar um novo código')}</button>
              <button type="button" className="botao botao--secundario" onClick={aoCancelar}>{tr('Cancelar')}</button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
