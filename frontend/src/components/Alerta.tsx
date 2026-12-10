import type { ReactNode } from 'react';
import type { ApiError } from '../api/http';
import { tr } from '../i18n';

interface AlertaProps {
  tipo: 'sucesso' | 'erro' | 'antifraude' | 'info';
  titulo: string;
  children?: ReactNode;
}

export function Alerta({ tipo, titulo, children }: AlertaProps) {
  const papel = tipo === 'erro' || tipo === 'antifraude' ? 'alert' : 'status';
  return (
    <div className={`alerta alerta--${tipo}`} role={papel} aria-live={papel === 'alert' ? 'assertive' : 'polite'}>
      <h3 className="alerta__titulo">
        {tipo === 'antifraude' && <span aria-hidden="true">🛡️ </span>}
        {titulo}
      </h3>
      {children}
    </div>
  );
}

/** Mostra um erro da API. Bloqueios do antifraude ganham um alerta próprio, com o motivo. */
export function AlertaErro({ erro }: { erro: ApiError }) {
  if (erro.bloqueadoPeloAntifraude) {
    return (
      <Alerta tipo="antifraude" titulo={tr('Transferência bloqueada pelo antifraude')}>
        <p>
          <strong>{tr('Motivo:')}</strong> {tr(erro.motivoAntifraude)}
        </p>
        <p>{tr('Nenhum valor saiu da conta. Se você não reconhece esta operação, desconfie: pode ser um golpe.')}</p>
      </Alerta>
    );
  }
  return (
    <Alerta tipo="erro" titulo={tr(erro.titulo)}>
      <p>{tr(erro.message)}</p>
      {erro.detalhes.length > 0 && (
        <ul>
          {erro.detalhes.map((d) => (
            <li key={d}>{tr(d)}</li>
          ))}
        </ul>
      )}
    </Alerta>
  );
}
