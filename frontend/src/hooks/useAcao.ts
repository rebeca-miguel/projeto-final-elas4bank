import { useCallback, useState } from 'react';
import { ApiError } from '../api/http';

/** Controla o ciclo de uma ação assíncrona: carregando → resultado ou erro. */
export function useAcao<A extends unknown[], R>(acao: (...args: A) => Promise<R>) {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<ApiError | null>(null);
  const [resultado, setResultado] = useState<R | null>(null);

  const executar = useCallback(
    async (...args: A): Promise<R | null> => {
      setCarregando(true);
      setErro(null);
      setResultado(null);
      try {
        const r = await acao(...args);
        setResultado(r);
        return r;
      } catch (e) {
        setErro(e instanceof ApiError ? e : new ApiError(500, { mensagem: 'Erro inesperado no navegador.' }));
        return null;
      } finally {
        setCarregando(false);
      }
    },
    [acao],
  );

  const limpar = useCallback(() => {
    setErro(null);
    setResultado(null);
  }, []);

  return { executar, carregando, erro, resultado, limpar };
}
