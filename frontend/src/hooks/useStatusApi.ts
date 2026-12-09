import { useEffect, useState } from 'react';
import { clientesApi } from '../api/servicos';
import { INTERVALO_STATUS_MS } from '../config';

export type StatusApi = 'verificando' | 'online' | 'offline';

/** Verifica de tempos em tempos se a API do Spring está respondendo. */
export function useStatusApi(): StatusApi {
  const [status, setStatus] = useState<StatusApi>('verificando');

  useEffect(() => {
    let ativo = true;
    const verificar = () =>
      clientesApi
        .listar()
        .then(() => ativo && setStatus('online'))
        .catch(() => ativo && setStatus('offline'));
    verificar();
    const id = setInterval(verificar, INTERVALO_STATUS_MS);
    return () => {
      ativo = false;
      clearInterval(id);
    };
  }, []);

  return status;
}
