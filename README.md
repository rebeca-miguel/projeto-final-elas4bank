# 🏦 Banco Elas4Bank — API Bancária Inteligente & Antifraude

API RESTful desenvolvida em **Java 17+ e Spring Boot** para o projeto final **Elas Tech (SoulCode Academy & PagBank)** — **Equipe 5**. O sistema combina operações bancárias completas (contas, transações, Pix e cartões) com **Inteligência Artificial Generativa (Spring AI + Groq)** e **Machine Learning (Python / Random Forest)** para atendimento virtual 24h e prevenção a fraudes em tempo real.

---

## 🚀 Tecnologias Utilizadas

* **Back-end:** Java, Spring Boot, Spring Web, Spring Data JPA, Bean Validation
* **Inteligência Artificial:** Spring AI com integração Groq (LLM + Function Calling / `@Tool` + `MessageWindowChatMemory`)
* **Motor Antifraude & ML:** Análise contextual com cruzamento de saldo/histórico em tempo real e suporte a modelo Random Forest (`Python / Pandas / joblib`)
* **Banco de Dados:** H2 Database (persistido em disco local `./data/elas4bankdb`)
* **Testes Automatizados:** JUnit 5 e Mockito
* **Build & Gerenciamento:** Maven

---

## ⚙️ Pré-requisitos e Configuração

1. **Java 17** ou superior instalado.
2. **Maven** configurado.
3. Crie um arquivo `.env` na raiz do projeto (ignorado pelo `.gitignore`) contendo sua chave de API da Groq:

```env
GROQ_API_KEY=sua_chave_api_groq_aqui
```

4. Execute a aplicação via IntelliJ IDEA ou terminal:

```bash
./mvnw spring-boot:run
```

* **URL base da API:** `http://localhost:8080`
* **Console H2:** `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/elas4bankdb`, usuário: `sa`, senha em branco).

---

## 🧪 Testes Automatizados

Para executar a suíte de testes unitários (JUnit 5 + Mockito):

```bash
./mvnw test
```

---

## 📌 Documentação dos Endpoints

### 1. Clientes (`/clientes`)
* **`POST /clientes`** — Cadastra um novo cliente.
```json
{
  "nome": "Maria Silva",
  "cpf": "123.456.789-00",
  "email": "maria@email.com",
  "telefone": "(11) 99999-9999"
}
```
* **`GET /clientes`** — Lista todos os clientes cadastrados.

---

### 2. Contas Bancárias (`/contas`)
* **`POST /contas`** — Abre uma conta `CORRENTE` ou `POUPANCA`.
```json
{
  "clienteId": 1,
  "agencia": "0001",
  "tipoConta": "CORRENTE"
}
```
* **`GET /contas`** — Lista todas as contas.
* **`GET /contas/{numeroConta}`** — Busca detalhes e saldo de uma conta específica.

---

### 3. Transações & Pix (`/transacoes`)
* **`POST /transacoes`** — Realiza `DEPOSITO`, `SAQUE` ou `TRANSFERENCIA` (incluindo transferências via Pix identificadas na descrição).

**Exemplo de Depósito:**
```json
{
  "tipo": "DEPOSITO",
  "valor": 2000.00,
  "descricao": "Depósito inicial em conta corrente",
  "contaDestino": "867685"
}
```

**Exemplo de Transferência / Pix:**
```json
{
  "tipo": "TRANSFERENCIA",
  "valor": 120.00,
  "descricao": "Transferência via PIX - Chave CPF",
  "contaOrigem": "867685",
  "contaDestino": "334620"
}
```
* **`GET /transacoes/conta/{contaId}`** — Retorna o extrato completo da conta.

---

### 4. Cartões de Crédito e Débito (`/cartoes`)
* **`POST /cartoes`** — Emite um novo cartão (`CREDITO` ou `DEBITO`) vinculado à conta.
```json
{
  "numeroConta": "867685",
  "tipoCartao": "CREDITO",
  "limite": 3500.00
}
```
* **`GET /cartoes`** — Lista todos os cartões emitidos.
* **`GET /cartoes/conta/{numeroConta}`** — Lista os cartões de uma conta.
* **`PATCH /cartoes/{id}/bloquear`** — Bloqueia preventivamente um cartão.
* **`PATCH /cartoes/{id}/desbloquear`** — Desbloqueia um cartão.

---

### 5. Motor Antifraude Inteligente (`/api/antifraude`)
* **`POST /api/antifraude/analisar`** — Avalia o risco de uma transação cruzando horário, localização, canal, saldo disponível e histórico recente do cliente no banco de dados.
```json
{
  "numeroConta": "867685",
  "valor": 8500.00,
  "localizacao": "Exterior - IP Desconhecido",
  "canal": "PIX_CHAVE_ALEATORIA_NOVO_DISPOSITIVO",
  "horaTransacao": 3
}
```
*Retorna `statusRisco` (`BAIXO`, `MEDIO`, `ALTO`), `scoreRisco` (0 a 100), `justificativa` detalhada e `recomendacaoAcao` (`APROVAR`, `SOLICITAR_AUTENTICACAO_EXTRA`, `BLOQUEAR`).*

---

### 6. Assistente Virtual 24h (`/assistente`)
* **`POST /assistente`** — Chat conversacional com memória de sessão e consulta real de dados via ferramentas (`@Tool`).
```json
{
  "conversa": "sessao-cliente-1",
  "texto": "Poderia me mostrar o saldo da conta 334620?"
}
```
*(Nota: caso o campo `conversa` seja omitido pelo front-end, a API assume automaticamente `"sessao-padrao"`).*

---

## 🛡️ Segurança e Versionamento

* Chaves de API (`.env`) e arquivos locais do banco H2 (`./data/`) estão devidamente protegidos no `.gitignore` para evitar exposição de credenciais e dados locais no repositório.
