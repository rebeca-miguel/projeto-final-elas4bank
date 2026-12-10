import { tr } from '../i18n';
import { FormNovaConta } from '../components/FormNovaConta';

/** Cadastro feito pela atendente: cliente + conta numa tela só. */
export function CadastroClienteConta() {
  return (
    <section aria-labelledby="titulo-cadastro">
      <h1 id="titulo-cadastro">{tr('Cadastrar cliente e abrir conta')}</h1>
      <FormNovaConta modo="atendente" />
    </section>
  );
}
