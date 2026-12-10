import { useState, type FormEvent } from 'react';
import { Campo } from '../components/Campo';
import { listaNegra, denunciarDestino, totalDenuncias } from '../hooks/listaNegra';
import { formatarDataHora, mascaraCpfDigitacao, soDigitos } from '../utils/formatacao';
import { numeroContaValido } from '../utils/validacao';
import { tr } from '../i18n';

/** Destinos denunciados como golpe. Alimentada pelas clientes (“fui vítima de golpe”) e pela atendente. */
export function ListaNegra() {
  const lista = listaNegra.usar();
  const [conta, setConta] = useState('');
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');

  const adicionar = (ev: FormEvent) => {
    ev.preventDefault();
    if (!numeroContaValido(conta)) { setErro(tr('Informe o número da conta com 6 dígitos.')); return; }
    denunciarDestino({ conta }, `manual-${Date.now()}`, motivo.trim() || 'Incluído pela atendente');
    setConta(''); setMotivo(''); setErro('');
  };

  return (
    <section aria-labelledby="titulo-ln">
      <h1 id="titulo-ln">{tr('Lista negra')}</h1>
      <p className="ajuda">{tr('Contas e CPFs de destino já denunciados como golpe. Quando alguém tenta enviar dinheiro para um deles, a operação fica em “Suspeitas” para você decidir.')}</p>

      {lista.length === 0 ? <p className="vazio">{tr('Nenhum destino na lista ainda.')}</p> : (
        <div className="tabela-rolagem">
          <table className="tabela">
            <caption className="sr-only">{tr('Lista negra')}</caption>
            <thead>
              <tr>
                <th scope="col">{tr('Conta')}</th>
                <th scope="col">{tr('Nome')}</th>
                <th scope="col">CPF</th>
                <th scope="col">{tr('Denúncias')}</th>
                <th scope="col">{tr('Motivos')}</th>
                <th scope="col">{tr('Última denúncia')}</th>
                <th scope="col">{tr('Ações')}</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((d) => (
                <tr key={d.id}>
                  <td>{d.conta}</td>
                  <td>{d.nome ?? '—'}</td>
                  <td>{d.cpf ? mascaraCpfDigitacao(d.cpf) : '—'}</td>
                  <td>{totalDenuncias(d)}</td>
                  <td>{d.motivos.map((m) => tr(m)).join('; ') || '—'}</td>
                  <td>{formatarDataHora(d.ultima)}</td>
                  <td><button className="botao botao--secundario" type="button" onClick={() => listaNegra.remover(d.id)}>{tr('Remover')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>{tr('Incluir destino manualmente')}</h2>
      <form className="formulario" onSubmit={adicionar} noValidate>
        <Campo rotulo={tr('Conta de destino')} value={conta} onChange={(e) => setConta(soDigitos(e.target.value).slice(0, 6))} erro={erro} inputMode="numeric" placeholder={tr('6 dígitos')} />
        <Campo rotulo={tr('Motivo (opcional)')} value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={120} />
        <button className="botao" type="submit">{tr('Incluir na lista negra')}</button>
      </form>
    </section>
  );
}
