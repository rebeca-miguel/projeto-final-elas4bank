import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';

interface Base {
  rotulo: string;
  erro?: string;
  ajuda?: ReactNode;
}

/** Campo de formulário acessível: rótulo ligado ao input e erro anunciado ao leitor de tela. */
export function Campo({ rotulo, erro, ajuda, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const idErro = `${id}-erro`;
  const idAjuda = `${id}-ajuda`;
  return (
    <div className={`campo${erro ? ' campo--invalido' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        aria-invalid={Boolean(erro)}
        aria-describedby={[erro && idErro, ajuda && idAjuda].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      {ajuda && !erro && <small id={idAjuda} className="campo__ajuda">{ajuda}</small>}
      {erro && <small id={idErro} className="campo__erro">{erro}</small>}
    </div>
  );
}

export function CampoSelecao({ rotulo, erro, children, ...props }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={`campo${erro ? ' campo--invalido' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      <select id={id} aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-erro` : undefined} {...props}>
        {children}
      </select>
      {erro && <small id={`${id}-erro`} className="campo__erro">{erro}</small>}
    </div>
  );
}
