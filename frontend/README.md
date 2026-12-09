# Elas4Bank – Front-end

Interface web do Elas4Bank, feita em **React 19 + TypeScript**, com **Vite**.

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 20 ou mais novo.

### Só para usar (apresentação)
O site já vem compilado em `src/main/resources/static`. Basta rodar o `Elas4bankApplication` no IntelliJ e abrir **http://localhost:8080**.

### Para desenvolver
```bash
cd frontend
npm install        # só na primeira vez
npm run dev        # abre em http://localhost:5173
```
Com o Spring rodando na porta 8080, o Vite repassa as chamadas da API para ele (proxy), sem precisar liberar CORS.

### Para gerar uma nova versão do site
```bash
npm run build      # checa os tipos e gera o site em ../src/main/resources/static
```
Depois é só reiniciar o Spring e fazer commit dos arquivos gerados.

### Testes
```bash
npm test           # 20 testes automatizados (Vitest + Testing Library)
```

## Organização

```
src/
├── api/          # tipos que espelham os DTOs do back-end, cliente HTTP e serviços por recurso
├── components/   # Layout, Alerta (inclui o alerta do antifraude) e Campo (formulário acessível)
├── hooks/        # useAcao (carregando/erro/resultado), useContasSalvas, useStatusApi
├── pages/        # uma tela por rota: Início, Cliente, Conta, Operações, Extrato, Eva
├── utils/        # formatação (moeda, datas, máscaras) e validações
├── styles/       # design tokens e estilos globais
└── config.ts     # valores que dependem do back-end (enum de poupança, endpoint da Eva)
```

## Decisões de projeto

- **Contrato com o back-end:** `src/api/types.ts` espelha `ClienteRequestDTO`, `ContaRequestDTO`, `TransacaoRequestDTO`, `TransacaoResponseDTO` e `ErroRespostaDTO`. As telas nunca chamam `fetch` direto: tudo passa por `src/api/http.ts`, que padroniza tempo limite, leitura da resposta e erros (`ApiError`).
- **Validação em duas camadas:** o front valida para dar resposta rápida (CPF com dígitos verificadores, e-mail, maioridade, valor com até 2 casas), mas a regra que vale é sempre a do back-end.
- **Antifraude:** quando a API responde "Transação bloqueada pelo antifraude", a tela mostra um alerta próprio com o motivo.
- **Rotas com `HashRouter`** (`/#/extrato`): o Spring serve apenas arquivos estáticos, então o `#` garante que atualizar a página funcione em qualquer tela.

## Segurança e LGPD

- O React escapa todo texto exibido (proteção contra XSS); o projeto não usa `dangerouslySetInnerHTML`.
- Nenhuma chave ou segredo no front: a chave da IA fica no back-end, em variável de ambiente.
- CPF exibido sempre mascarado (`***.982.247-**`) e nunca guardado no navegador. A lista "Minhas contas" guarda só id, número da conta, tipo e nome resumido.
- A Eva conversa por `POST /assistente` (`PerguntaDTO` → `RespostaDTO`). O identificador da conversa fica no `sessionStorage` e some ao fechar a aba. A resposta é exibida como texto puro, nunca como HTML.
- **Limitações conhecidas:** o back-end ainda não tem autenticação (login/JWT) nem HTTPS. Em produção, esses dois itens são obrigatórios.

## Pendências

- Telas para cartões (`/cartoes`) e para a análise de risco com IA (`/api/antifraude/analisar`), que já existem no back-end.
