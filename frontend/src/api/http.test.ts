import { ApiError, STATUS_SEM_CONEXAO, requisicao } from './http';

const capturar = (p: Promise<unknown>) => p.then(() => { throw new Error('esperava erro'); }, (e: unknown) => e as ApiError);

const respostaJson = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } });

describe('requisicao', () => {
  afterEach(() => vi.restoreAllMocks());

  it('devolve o corpo em caso de sucesso', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(respostaJson(201, { id: 1, nome: 'Maria' }));
    await expect(requisicao('POST', '/clientes', { nome: 'Maria' })).resolves.toEqual({ id: 1, nome: 'Maria' });
  });

  it('converte o ErroRespostaDTO em ApiError com título, mensagem e detalhes', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      respostaJson(400, {
        status: 400,
        erro: 'Erro de validação nos dados enviados',
        mensagem: 'Verifique os campos obrigatórios e tente novamente.',
        detalhes: ['cpf: O CPF deve conter exatamente 11 dígitos numéricos'],
      }),
    );
    const erro = await capturar(requisicao('POST', '/clientes', {}));
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.httpStatus).toBe(400);
    expect(erro.titulo).toBe('Erro de validação nos dados enviados');
    expect(erro.detalhes).toEqual(['cpf: O CPF deve conter exatamente 11 dígitos numéricos']);
    expect(erro.bloqueadoPeloAntifraude).toBe(false);
  });

  it('reconhece bloqueio do antifraude e extrai o motivo', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      respostaJson(400, {
        erro: 'Violação de regra de negócio',
        mensagem: 'Transação bloqueada pelo antifraude: Quantidade de operações em 24 horas acima do normal.',
        detalhes: [],
      }),
    );
    const erro = await capturar(requisicao('POST', '/transacoes', {}));
    expect(erro.bloqueadoPeloAntifraude).toBe(true);
    expect(erro.motivoAntifraude).toBe('Quantidade de operações em 24 horas acima do normal.');
  });

  it('trata API fora do ar como erro de conexão', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const erro = await capturar(requisicao('GET', '/clientes'));
    expect(erro.httpStatus).toBe(STATUS_SEM_CONEXAO);
    expect(erro.titulo).toBe('Sem conexão com a API');
  });
});
