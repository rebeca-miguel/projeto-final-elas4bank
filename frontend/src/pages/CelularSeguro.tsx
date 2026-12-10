import { useState, type FormEvent } from 'react';
import { Alerta } from '../components/Alerta';
import { Campo } from '../components/Campo';
import { ValidacaoToken } from '../components/ValidacaoToken';
import { tr } from '../i18n';
import { celularValido, clienteIdDaSessao, guardarCelular, lerCelular, mascaraCelularDigitacao, mascararCelular } from '../utils/seguranca';

/** Celular seguro: é para onde vão os códigos (SMS) das transferências e pagamentos. Para trocar, é preciso confirmar com um código no e-mail. */
export function CelularSeguro() {
  const clienteId = clienteIdDaSessao();
  const [atual, setAtual] = useState(() => (clienteId === null ? null : lerCelular(clienteId)));
  const [novo, setNovo] = useState('');
  const [erro, setErro] = useState<string>();
  const [pendente, setPendente] = useState<string | null | undefined>(undefined); // undefined = nada pendente; null = remover
  const [aviso, setAviso] = useState<string | null>(null);

  const aplicar = (celular: string | null) => {
    if (clienteId === null) return;
    guardarCelular(clienteId, celular);
    setAtual(celular);
    setNovo('');
    setPendente(undefined);
    setAviso(celular ? tr('Celular seguro salvo! Os códigos vão para o SMS {n}.', { n: mascararCelular(celular) }) : tr('Celular seguro removido. Os códigos passam a ir só para o e-mail.'));
  };

  const salvar = (ev: FormEvent) => {
    ev.preventDefault();
    setAviso(null);
    if (!celularValido(novo)) return setErro(tr('Informe o celular com DDD, por exemplo (11) 98765-4321.'));
    setErro(undefined);
    if (atual) setPendente(novo);
    else aplicar(novo);
  };

  return (
    <section aria-labelledby="titulo-cel">
      <h1 id="titulo-cel">{tr('Celular seguro')}</h1>
      <p className="ajuda">{tr('É para este celular que enviamos o código (token) de Pix, TED e pagamento de conta. Sem celular seguro, o código vai para o e-mail cadastrado.')}</p>

      <p>
        {atual ? tr('Celular seguro atual: {n}', { n: mascararCelular(atual) }) : tr('Você ainda não cadastrou um celular seguro.')}
      </p>

      {pendente !== undefined ? (
        <ValidacaoToken
          apenasEmail
          resumo={pendente ? tr('Trocar o celular seguro para {n}', { n: mascararCelular(pendente) }) : tr('Remover o celular seguro')}
          aoConfirmar={() => aplicar(pendente)}
          aoCancelar={() => setPendente(undefined)}
        />
      ) : (
        <form className="formulario" onSubmit={salvar} noValidate>
          <Campo rotulo={atual ? tr('Novo celular (com DDD)') : tr('Celular (com DDD)')} value={novo} onChange={(e) => { setNovo(mascaraCelularDigitacao(e.target.value)); setErro(undefined); }} erro={erro} inputMode="tel" placeholder="(11) 98765-4321" autoComplete="tel" />
          <button className="botao" type="submit">{atual ? tr('Trocar celular seguro') : tr('Salvar celular seguro')}</button>
          {atual && (
            <button type="button" className="botao botao--secundario" onClick={() => setPendente(null)}>{tr('Remover celular seguro')}</button>
          )}
        </form>
      )}
      {aviso && <Alerta tipo="sucesso" titulo={tr('Pronto!')}><p>{aviso}</p></Alerta>}
      <p className="ajuda">{tr('Trocar ou remover o celular exige um código enviado ao e-mail cadastrado.')}</p>
    </section>
  );
}
