import { useState } from 'react';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
import { tr } from '../i18n';
import { formatarMoeda } from '../utils/formatacao';

/** Nome, saldo (com o olhinho que esconde o valor) e a linha colorida do projeto. */
export function SaldoCard({ nome, saldo, bloqueada = false, detalhar = false }: { nome?: string; saldo: number; bloqueada?: boolean; detalhar?: boolean }) {
  // Conta bloqueada: todo o saldo fica bloqueado (o back-end ainda não tem bloqueio parcial de valores).
  const bloqueado = bloqueada ? saldo : 0;
  const mostrar = (v: number) => (oculto ? 'R$ ••••••' : formatarMoeda(v));
  const [oculto, setOculto] = useState(false);
  return (
    <>
      <div className="saldo-card">
        {nome && <p className="saldo-card__nome">{nome}</p>}
        <h2>{tr('Saldo')}</h2>
        <div className="saldo-card__linha">
          <p className="saldo-card__valor">{oculto ? 'R$ ••••••' : formatarMoeda(saldo)}</p>
          <button type="button" className="saldo-card__olho" onClick={() => setOculto((o) => !o)} aria-pressed={oculto} aria-label={oculto ? tr('Mostrar saldo') : tr('Ocultar saldo')} title={oculto ? tr('Mostrar saldo') : tr('Ocultar saldo')}>
            {oculto ? <IconEyeOff size={22} stroke={1.75} aria-hidden="true" /> : <IconEye size={22} stroke={1.75} aria-hidden="true" />}
          </button>
        </div>
        {detalhar && (
          <dl className="saldo-card__detalhe">
            <div><dt>{tr('Saldo bloqueado')}</dt><dd>{mostrar(bloqueado)}</dd></div>
          </dl>
        )}
        {bloqueada && <p className="saldo-card__info"><strong>{tr('Esta conta está bloqueada.')}</strong></p>}
      </div>
      <div className="saldo-linha" aria-hidden="true" />
    </>
  );
}
