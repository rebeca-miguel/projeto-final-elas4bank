import { useEffect, useState } from 'react';
import { IconMessageChatbot, IconX } from '@tabler/icons-react';
import { Eva } from '../pages/Eva';
import { tr } from '../i18n';

/** A Eva fica no canto inferior direito, em qualquer tela. A conversa é mantida ao fechar o painel. */
export function EvaFlutuante() {
  const [aberta, setAberta] = useState(false);
  const [jaAbriu, setJaAbriu] = useState(false);

  // Outras telas (ex.: Serviços) podem abrir a Eva por este evento.
  useEffect(() => {
    const abrir = () => {
      setAberta(true);
      setJaAbriu(true);
    };
    window.addEventListener('elas4bank:abrir-eva', abrir);
    return () => window.removeEventListener('elas4bank:abrir-eva', abrir);
  }, []);

  const alternar = () => {
    setAberta((a) => !a);
    setJaAbriu(true);
  };

  return (
    <div className="eva-flutuante">
      {jaAbriu && (
        <div className="eva-flutuante__painel" hidden={!aberta} role="dialog" aria-label={tr('Conversa com a Eva')}>
          <div className="eva-flutuante__topo">
            <strong>Eva</strong>
            <span>{tr('assistente do Elas4Bank')}</span>
          </div>
          <Eva compacto />
        </div>
      )}
      <button type="button" className="eva-flutuante__botao" onClick={alternar} aria-expanded={aberta} aria-label={aberta ? tr('Fechar a Eva') : tr('Falar com a Eva')} title={aberta ? tr('Fechar a Eva') : tr('Falar com a Eva')}>
        {aberta ? <IconX size={26} stroke={1.75} /> : <IconMessageChatbot size={26} stroke={1.75} />}
      </button>
    </div>
  );
}
