# Casos de Teste – Elas4Bank (API)

**Responsável:** Ivyh (QA – Equipe 5)
**Ferramenta:** Postman – Collection `Elas4Bank`
**Ambiente:** `http://localhost:8080`
**Endpoint testado:** `POST /clientes` (`ClienteController`)
**Data de referência para os testes de idade:** 09/12/2026
**Banco de dados:** H2 gravado em arquivo (pasta `data/`). Na collection do Postman, CPFs e e-mails dos cenários 1 e 2 são gerados a cada execução, para não colidir com dados de execuções anteriores.

**Legenda de fluxos**
- **Normal:** caminho feliz, o sistema deve aceitar.
- **Alternativo:** caminho diferente que também deve dar certo.
- **Negativo:** o sistema deve recusar.
- **Borda:** valor limite, na fronteira entre aceitar e recusar.

**Formato das respostas de erro (`GlobalExceptionHandler`)**
- Erro de validação do DTO: status `400`, campo `erro` = "Erro de validação nos dados enviados" e a lista `detalhes` no formato `"campo: mensagem"`.
- Erro de regra de negócio (`RegraNegocioException`): status `400`, campo `erro` = "Violação de regra de negócio" e `mensagem` com o texto da regra.

---

## Cenário 1 – Validação de CPF no cadastro

### CT-01 – Cadastrar cliente com CPF novo (fluxo normal)
**Regra coberta:** Regra 1 – CPF válido e único

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe cliente cadastrada com o CPF `529.982.247-25` nem com o e-mail `maria.silva@email.com`.

**Dados de entrada:**
```json
{ "nome": "Maria Silva", "cpf": "52998224725", "email": "maria.silva@email.com", "dataNascimento": "1995-05-10" }
```

**Passos:**
1. Abrir o request "CT-01" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `201 Created`. O corpo da resposta traz a cliente criada, com id, nome, CPF, e-mail e data de nascimento.

---

### CT-02 – Cadastrar cliente com CPF já existente (fluxo negativo)
**Regra coberta:** Regra 1 – CPF único

**Pré-condição:** Sistema rodando em `localhost:8080`. Já existe cliente cadastrada com o CPF `529.982.247-25` (CT-01 executado com sucesso).

**Dados de entrada** (e-mail diferente do CT-01, para garantir que o erro venha do CPF):
```json
{ "nome": "Flora Belas", "cpf": "52998224725", "email": "flora.belas@email.com", "dataNascimento": "2000-02-28" }
```

**Passos:**
1. Abrir o request "CT-02" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "Já existe um cliente cadastrado com este CPF." A cliente não é cadastrada novamente.

---

### CT-03 – Cadastrar cliente com CPF formatado (fluxo alternativo)
**Regra coberta:** Regra 1 – CPF válido (aceito com ou sem pontuação, conforme combinado com a equipe)

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe cliente cadastrada com o CPF `390.533.447-05`.

**Dados de entrada:**
```json
{ "nome": "Juliana Barros", "cpf": "390.533.447-05", "email": "juliana.barros@email.com", "dataNascimento": "1998-10-30" }
```

**Passos:**
1. Abrir o request "CT-03" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `201 Created`. A cliente é cadastrada e o CPF é salvo sem pontuação: `39053344705`.
> ⚠️ **Divergência a confirmar:** o `ClienteRequestDTO` tem `@Pattern("\\d{11}")`, que só aceita 11 números. Pelo código, este CPF deve ser recusado com `400` ("O CPF deve conter exatamente 11 dígitos numéricos") antes de chegar ao `replaceAll` do `ClienteService`. Se a regra for aceitar pontuação, é bug no DTO. Se a regra for recusar, o resultado esperado deste CT muda para `400`.

---

### CT-04 – Cadastrar cliente estrangeira com passaporte no campo CPF (fluxo negativo)
**Regra coberta:** Regra 1 – CPF válido (apenas números)

**Pré-condição:** Sistema rodando em `localhost:8080`.

**Dados de entrada:**
```json
{ "nome": "Mikasa Matsuki", "cpf": "AB136798709", "email": "mikasa.matsuki@email.com", "dataNascimento": "1999-10-03" }
```

**Passos:**
1. Abrir o request "CT-04" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "cpf: O CPF deve conter exatamente 11 dígitos numéricos". A cliente não é cadastrada.

---

### CT-05 – Cadastrar cliente com CPF composto só por letras (fluxo negativo)
**Regra coberta:** Regra 1 – CPF válido (apenas números)

**Pré-condição:** Sistema rodando em `localhost:8080`.

**Dados de entrada:**
```json
{ "nome": "José Henrique", "cpf": "ABCDEFGHIJK", "email": "jose.henrique@email.com", "dataNascimento": "2001-01-18" }
```

**Passos:**
1. Abrir o request "CT-05" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "cpf: O CPF deve conter exatamente 11 dígitos numéricos". A cliente não é cadastrada.

---

### CT-06 – Cadastrar cliente com CPF de 10 dígitos (fluxo de borda)
**Regra coberta:** Regra 1 – CPF com exatamente 11 dígitos

**Pré-condição:** Sistema rodando em `localhost:8080`.

**Dados de entrada:**
```json
{ "nome": "Claudio Ricardo", "cpf": "5198758991", "email": "claudio.ricardo@email.com", "dataNascimento": "1997-05-03" }
```

**Passos:**
1. Abrir o request "CT-06" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "cpf: O CPF deve conter exatamente 11 dígitos numéricos".

---

### CT-07 – Cadastrar cliente com CPF de 12 dígitos (fluxo de borda)
**Regra coberta:** Regra 1 – CPF com exatamente 11 dígitos

**Pré-condição:** Sistema rodando em `localhost:8080`.

**Dados de entrada:**
```json
{ "nome": "Marcio Luis", "cpf": "897665707998", "email": "marcio.luis@email.com", "dataNascimento": "2003-10-11" }
```

**Passos:**
1. Abrir o request "CT-07" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "cpf: O CPF deve conter exatamente 11 dígitos numéricos".

---

### CT-08 – Cadastrar cliente com CPF vazio (fluxo negativo)
**Regra coberta:** Regra 1 – CPF obrigatório

**Pré-condição:** Sistema rodando em `localhost:8080`.

**Dados de entrada:**
```json
{ "nome": "Luciana Pereira", "cpf": "", "email": "luciana.pereira@email.com", "dataNascimento": "2000-02-20" }
```

**Passos:**
1. Abrir o request "CT-08" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "cpf: O CPF é obrigatório". A cliente não é cadastrada.
> Observação: como o campo também tem `@Pattern`, a lista `detalhes` pode trazer junto "cpf: O CPF deve conter exatamente 11 dígitos numéricos".

---

## Cenário 2 – Validação de maioridade

> As datas de nascimento abaixo valem para execução em **09/12/2026**. Se o teste for executado em outro dia, recalcular a partir da data de execução.

### CT-09 – Cadastrar cliente com 17 anos e 364 dias (fluxo de borda)
**Regra coberta:** Regra 2 – Cliente deve ter pelo menos 18 anos

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe cliente cadastrada com o CPF `714.602.380-01`. Data de execução: 09/12/2026.

**Dados de entrada:**
```json
{ "nome": "Luana Pavanato", "cpf": "71460238001", "email": "luana.pavanato@email.com", "dataNascimento": "2008-12-10" }
```

**Passos:**
1. Abrir o request "CT-09" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "O cliente deve ter pelo menos 18 anos." A cliente não é cadastrada.

---

### CT-10 – Cadastrar cliente que completa 18 anos no dia do cadastro (fluxo de borda)
**Regra coberta:** Regra 2 – Cliente deve ter pelo menos 18 anos

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe cliente cadastrada com o CPF `865.213.907-59`. Data de execução: 09/12/2026.

**Dados de entrada:**
```json
{ "nome": "Beatriz Nogueira", "cpf": "86521390759", "email": "beatriz.nogueira@email.com", "dataNascimento": "2008-12-09" }
```

**Passos:**
1. Abrir o request "CT-10" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `201 Created`. A cliente é cadastrada, porque completa 18 anos hoje.

---

### CT-11 – Cadastrar cliente sem data de nascimento (fluxo negativo)
**Regra coberta:** Regra 2 – Data de nascimento obrigatória para validar a maioridade

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe cliente cadastrada com o CPF `248.137.560-26`.

**Dados de entrada** (campo `dataNascimento` não enviado):
```json
{ "nome": "Luna Bela", "cpf": "24813756026", "email": "luna.bela@email.com" }
```

**Passos:**
1. Abrir o request "CT-11" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "dataNascimento: A data de nascimento é obrigatória". A cliente não é cadastrada.

---

### CT-12 – Cadastrar cliente com data de nascimento no futuro (fluxo negativo)
**Regra coberta:** Regra 2 – Data de nascimento válida (não pode ser futura)

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe cliente cadastrada com o CPF `631.904.857-39`.

**Dados de entrada:**
```json
{ "nome": "Amalia Freitas", "cpf": "63190485739", "email": "amalia.freitas@email.com", "dataNascimento": "2030-01-01" }
```

**Passos:**
1. Abrir o request "CT-12" no Postman.
2. Conferir o método `POST` e a URL `/clientes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "dataNascimento: A data de nascimento deve estar no passado". A cliente não é cadastrada.

---

## Cenário 3 – Saque

**Endpoint testado:** `POST /transacoes` (`TransacaoController`), com `"tipo": "SAQUE"`.
**Conferência do saldo:** `GET /contas/{id}` (`ContaController`), campo `saldo`.

**Massa de dados comum aos CTs deste cenário:** antes de cada CT, criar uma conta via `POST /contas` e deixá-la com saldo de **R$ 100,00** (depósito via `POST /transacoes` com `"tipo": "DEPOSITO"`). Guardar o **id** (para consultar o saldo) e o **número da conta** (para o JSON da transação).

> Os campos `contaOrigem` e `contaDestino` recebem o **número da conta** (texto, ex.: `"078884"`), conforme o teste executado pela Rebeca em 09/12. A conferência do saldo usa o **id** da conta em `GET /contas/{id}`.

### CT-13 – Sacar valor igual ao saldo (fluxo de borda)
**Regra coberta:** Regra 3 – Saque não pode ser superior ao saldo

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{ "tipo": "SAQUE", "valor": 100.00, "contaOrigem": "<número da conta criada na pré-condição>" }
```

**Passos:**
1. Abrir o request "CT-13" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"SAQUE"`, `valor` = `100.00`, `contaOrigem` = número da conta e `contaDestino` = `null`.
2. O saldo da conta passa a ser **R$ 0,00**.

---

### CT-14 – Sacar valor superior ao saldo (fluxo de borda)
**Regra coberta:** Regra 3 – Saque não pode ser superior ao saldo

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{ "tipo": "SAQUE", "valor": 100.01, "contaOrigem": "<número da conta criada na pré-condição>" }
```

**Passos:**
1. Abrir o request "CT-14" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "Saldo insuficiente."
2. O saldo da conta **permanece** em R$ 100,00.

---

### CT-15 – Sacar valor inferior ao saldo (fluxo normal)
**Regra coberta:** Regra 3 – Saque não pode ser superior ao saldo

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{ "tipo": "SAQUE", "valor": 50.00, "contaOrigem": "<número da conta criada na pré-condição>" }
```

**Passos:**
1. Abrir o request "CT-15" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"SAQUE"`, `valor` = `50.00`, `contaOrigem` = número da conta e `contaDestino` = `null`.
2. O saldo da conta passa a ser **R$ 50,00**.

---

### CT-16 – Sacar o menor valor possível, R$ 0,01 (fluxo de borda)
**Regra coberta:** Validação – Valor da transação deve ser maior que zero

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{ "tipo": "SAQUE", "valor": 0.01, "contaOrigem": "<número da conta criada na pré-condição>" }
```

**Passos:**
1. Abrir o request "CT-16" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `tipo` = `"SAQUE"` e `valor` = `0.01`.
2. O saldo da conta passa a ser **R$ 99,99**.

---

### CT-17 – Sacar valor zero (fluxo de borda)
**Regra coberta:** Validação – Valor da transação deve ser maior que zero

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{ "tipo": "SAQUE", "valor": 0.00, "contaOrigem": "<número da conta criada na pré-condição>" }
```

**Passos:**
1. Abrir o request "CT-17" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "valor: O valor da transação deve ser maior que zero".
2. O saldo da conta **permanece** em R$ 100,00.

---

### CT-18 – Sacar valor negativo (fluxo negativo)
**Regra coberta:** Validação – Valor da transação deve ser maior que zero

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{ "tipo": "SAQUE", "valor": -50.00, "contaOrigem": "<número da conta criada na pré-condição>" }
```

**Passos:**
1. Abrir o request "CT-18" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "valor: O valor da transação deve ser maior que zero".
2. O saldo da conta **permanece** em R$ 100,00 (o valor negativo não pode virar um depósito disfarçado).

---

### CT-19 – Sacar sem informar o valor (fluxo negativo)
**Regra coberta:** Validação – Valor obrigatório

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada** (campo `valor` não enviado):
```json
{ "tipo": "SAQUE", "contaOrigem": "<número da conta criada na pré-condição>" }
```

**Passos:**
1. Abrir o request "CT-19" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "valor: O valor é obrigatório". O saldo permanece em R$ 100,00.

---

### CT-20 – Sacar de uma conta inexistente (fluxo negativo)
**Regra coberta:** Regra 3 – Saque só pode ser feito de conta existente e ativa

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe conta com o número `999999`.

**Dados de entrada:**
```json
{ "tipo": "SAQUE", "valor": 50.00, "contaOrigem": "999999" }
```

**Passos:**
1. Abrir o request "CT-20" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `404 Not Found`, erro "Recurso não encontrado" e mensagem "Conta de origem não encontrada: 999999" Nenhuma transação é registrada.

---

## Cenário 4 – Abertura de conta

**Endpoint testado:** `POST /contas` (`ContaController`). Campos: `clienteId`, `agencia` e `tipoConta`. O número da conta é gerado pelo sistema (6 dígitos). Não existe campo de saldo inicial: toda conta nasce com saldo zero.

### CT-21 – Abrir conta corrente para cliente existente (fluxo normal)
**Regra coberta:** Regra 4 – Conta deve ser do tipo CORRENTE ou POUPANCA e pertencer a uma cliente cadastrada

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma cliente cadastrada (id guardado em `clienteId`).

**Dados de entrada:**
```json
{"clienteId": "<id da cliente>", "agencia": "0001", "tipoConta": "CORRENTE"}
```

**Passos:**
1. Abrir o request "CT-21" no Postman.
2. Conferir o método `POST` e a URL `/contas`.
3. Clicar em **Send**.

**Resultado esperado:** Status `201 Created`. O corpo traz a conta com `id` preenchido, `numeroConta` com 6 dígitos gerado pelo sistema, `agencia` = `"0001"`, `tipoConta` = `"CORRENTE"` e saldo `0`.

> ⚠️ Suspeita de bug nº 8: o `ContaService.criar` não grava `agencia` nem `tipoConta`; esses campos podem voltar vazios.

---

### CT-22 – Abrir conta poupança para cliente existente (fluxo alternativo)
**Regra coberta:** Regra 4 – Conta deve ser do tipo CORRENTE ou POUPANCA

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma cliente cadastrada (id guardado em `clienteId`).

**Dados de entrada:**
```json
{"clienteId": "<id da cliente>", "agencia": "0001", "tipoConta": "POUPANCA"}
```

**Passos:**
1. Abrir o request "CT-22" no Postman.
2. Conferir o método `POST` e a URL `/contas`.
3. Clicar em **Send**.

**Resultado esperado:** Status `201 Created`. O corpo traz a conta com `numeroConta` gerado e `tipoConta` = `"POUPANCA"`.

---

### CT-23 – Abrir conta com tipo inexistente (fluxo negativo)
**Regra coberta:** Regra 4 – Conta deve ser do tipo CORRENTE ou POUPANCA

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma cliente cadastrada (id guardado em `clienteId`).

**Dados de entrada:**
```json
{"clienteId": "<id da cliente>", "agencia": "0001", "tipoConta": "SALARIO"}
```

**Passos:**
1. Abrir o request "CT-23" no Postman.
2. Conferir o método `POST` e a URL `/contas`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Requisição inválida" e mensagem "Verifique o formato dos dados enviados (JSON, datas e valores permitidos)." Nenhuma conta é criada.

---

### CT-24 – Abrir conta sem informar o tipo (fluxo negativo)
**Regra coberta:** Regra 4 – Tipo da conta obrigatório

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma cliente cadastrada (id guardado em `clienteId`).

**Dados de entrada:**
```json
{"clienteId": "<id da cliente>", "agencia": "0001"}
```

**Passos:**
1. Abrir o request "CT-24" no Postman.
2. Conferir o método `POST` e a URL `/contas`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "tipoConta: O tipo da conta (CORRENTE ou POUPANCA) é obrigatório".

---

### CT-25 – Abrir conta para cliente inexistente (fluxo negativo)
**Regra coberta:** Regra 4 – Conta deve pertencer a uma cliente cadastrada

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe cliente com o id `99999`.

**Dados de entrada:**
```json
{"clienteId": 99999, "agencia": "0001", "tipoConta": "CORRENTE"}
```

**Passos:**
1. Abrir o request "CT-25" no Postman.
2. Conferir o método `POST` e a URL `/contas`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "Cliente não encontrado." Nenhuma conta é criada.

---

### CT-26 – Abrir conta sem agência (fluxo negativo)
**Regra coberta:** Regra 4 – Agência obrigatória

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma cliente cadastrada (id guardado em `clienteId`).

**Dados de entrada:**
```json
{"clienteId": "<id da cliente>", "agencia": "", "tipoConta": "CORRENTE"}
```

**Passos:**
1. Abrir o request "CT-26" no Postman.
2. Conferir o método `POST` e a URL `/contas`.
3. Clicar em **Send**.

**Resultado esperado:** Status `400 Bad Request`, erro "Erro de validação nos dados enviados" e `detalhes` contendo "agencia: A agência é obrigatória".

---

## Cenário 5 – Depósito

**Endpoint testado:** `POST /transacoes` com `"tipo": "DEPOSITO"`. O depósito usa o campo `contaDestino` (número da conta).

### CT-27 – Depositar em conta existente (fluxo normal)
**Regra coberta:** Regra 5 – Depósito deve ser maior que zero e creditado em conta existente

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta ativa com saldo de R$ 0,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{"tipo": "DEPOSITO", "valor": 100.00, "contaDestino": "<número da conta de origem>"}
```

**Passos:**
1. Abrir o request "CT-27" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"DEPOSITO"`, `valor` = `100.00`, `contaOrigem` = `null`, `contaDestino` = número da conta de destino.
2. O saldo da conta passa a ser **R$ 100,00**.

---

### CT-28 – Depositar em conta inexistente (fluxo negativo)
**Regra coberta:** Regra 5 – Depósito só em conta existente

**Pré-condição:** Sistema rodando em `localhost:8080`. Não existe conta com o número `999999`.

**Dados de entrada:**
```json
{"tipo": "DEPOSITO", "valor": 100.00, "contaDestino": "999999"}
```

**Passos:**
1. Abrir o request "CT-28" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.

**Resultado esperado:** Status `404 Not Found`, erro "Recurso não encontrado" e mensagem "Conta de destino não encontrada: 999999"

---

## Cenário 6 – Transferência

**Endpoint testado:** `POST /transacoes` com `"tipo": "TRANSFERENCIA"`. Usa `contaOrigem` e `contaDestino` (números das contas). A transferência é a única operação que passa pelo antifraude.

### CT-29 – Transferir valor menor que o saldo (fluxo normal)
**Regra coberta:** Regra 6 – Transferência debita a origem e credita o destino

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta de origem com saldo de R$ 100,00 e uma conta de destino com saldo de R$ 0,00 (ambas criadas via `POST /contas`). Executar fora do horário das 00h às 03h59 (por causa da regra de madrugada do antifraude).

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 30.00, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-29" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"TRANSFERENCIA"`, `valor` = `30.00`, `contaOrigem` = número da conta de origem, `contaDestino` = número da conta de destino.
2. O saldo da origem passa a ser **R$ 70,00** e o do destino **R$ 30,00**.

---

### CT-30 – Transferir valor maior que o saldo (fluxo de borda)
**Regra coberta:** Regra 6 – Transferência não pode ser maior que o saldo

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta de origem com saldo de R$ 100,00 e uma conta de destino com saldo de R$ 0,00 (ambas criadas via `POST /contas`). Executar fora do horário das 00h às 03h59 (por causa da regra de madrugada do antifraude).

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 100.01, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-30" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "Saldo insuficiente."
2. Os saldos **não mudam**: origem continua R$ 100,00 e destino R$ 0,00.

---

### CT-31 – Transferir para a própria conta (fluxo negativo)
**Regra coberta:** Regra 6 – Origem e destino devem ser contas diferentes

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta com saldo de R$ 100,00 (criada via `POST /contas`).

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 30.00, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de origem>"}
```

**Passos:**
1. Abrir o request "CT-31" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "A conta de origem e a de destino devem ser diferentes."
2. O saldo continua R$ 100,00.

---

### CT-32 – Transferir para conta inexistente (fluxo negativo)
**Regra coberta:** Regra 6 – Destino deve ser uma conta existente

**Pré-condição:** Sistema rodando em `localhost:8080`. Existe uma conta de origem com saldo de R$ 100,00. Não existe conta com o número `999999`.

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 30.00, "contaOrigem": "<número da conta de origem>", "contaDestino": "999999"}
```

**Passos:**
1. Abrir o request "CT-32" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `404 Not Found`, erro "Recurso não encontrado" e mensagem "Conta de destino não encontrada: 999999"
2. O saldo da origem continua R$ 100,00.

---

## Cenário 7 – Antifraude (transferências)

**Regras implementadas no `AntifraudeService`** (avaliadas na ordem abaixo; a primeira que bater bloqueia):

| # | Condição | Resultado | Motivo |
|---|---|---|---|
| 7a | Hora entre 00h e 03h59 **e** valor > R$ 327,15 | Bloqueia | Transferência de valor alto na madrugada (00h às 03h), padrão típico de golpe. |
| 7b | Mais de 14 operações da conta de origem nas últimas 24h | Bloqueia | Quantidade de operações em 24 horas acima do normal. |
| 7c | 10 ou mais operações nas últimas 24h **e** valor ≤ R$ 75,96 | Bloqueia | Muitas operações de valor baixo em 24 horas, padrão de teste de golpe. |
| – | Nenhuma das anteriores | Aprova | – |

As "operações anteriores" contam todas as transações em que a conta foi **origem** (saques e transferências). Depósitos não entram na conta.

> ⚠️ **Diferença em relação à árvore do Projeto 3:** na árvore, a regra da madrugada só bloqueava quando a conta de destino tinha mais de 63 dias e o valor passava de R$ 327,15 (ou categoria "outros"), e as regras de quantidade valiam só depois das 03h. O código atual não usa idade da conta de destino nem categoria, e aplica as regras de quantidade em qualquer horário. Registrado como observação nº 11.

### CT-33 – Transferir R$ 327,16 na madrugada (fluxo de borda)
**Regra coberta:** Regra 7a – Antifraude: bloquear transferência acima de R$ 327,15 entre 00h e 03h59

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 1.000,00 e conta de destino com R$ 0,00. **Executar entre 00h00 e 03h59** (horário do servidor).

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 327.16, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-33" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "Transação bloqueada pelo antifraude: Transferência de valor alto na madrugada (00h às 03h), padrão típico de golpe."
2. O saldo da origem **não muda** (R$ 1.000,00) e o destino continua R$ 0,00.

> ⚠️ Este CT depende do relógio do servidor (`LocalDateTime.now()`). Fora do horário indicado, o resultado muda. Ver sugestão de melhoria nº 10.

---

### CT-34 – Transferir R$ 327,15 na madrugada (fluxo de borda)
**Regra coberta:** Regra 7a – Antifraude: bloquear transferência acima de R$ 327,15 entre 00h e 03h59

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 1.000,00 e conta de destino com R$ 0,00. **Executar entre 00h00 e 03h59** (horário do servidor).

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 327.15, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-34" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"TRANSFERENCIA"`, `valor` = `327.15`, `contaOrigem` = número da conta de origem, `contaDestino` = número da conta de destino.
2. A transferência **não** é bloqueada. O destino passa a ter R$ 327,15.

> ⚠️ Este CT depende do relógio do servidor (`LocalDateTime.now()`). Fora do horário indicado, o resultado muda. Ver sugestão de melhoria nº 10.

---

### CT-35 – Transferir valor alto fora da madrugada (fluxo normal)
**Regra coberta:** Regra 7a – Antifraude: bloquear transferência acima de R$ 327,15 entre 00h e 03h59

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 1.000,00 e conta de destino com R$ 0,00. **Executar entre 04h00 e 23h59**.

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 500.00, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-35" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"TRANSFERENCIA"`, `valor` = `500.00`, `contaOrigem` = número da conta de origem, `contaDestino` = número da conta de destino.
2. A transferência **não** é bloqueada. O destino passa a ter R$ 500,00.

> ⚠️ Este CT depende do relógio do servidor (`LocalDateTime.now()`). Fora do horário indicado, o resultado muda. Ver sugestão de melhoria nº 10.

---

### CT-36 – Transferir com 14 operações anteriores em 24h (fluxo de borda)
**Regra coberta:** Regra 7b – Antifraude: bloquear quando a conta de origem já fez mais de 14 operações nas últimas 24 horas

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 100,00 e **14 saques de R$ 1,00 feitos nas últimas 24 horas** (a collection faz esses saques automaticamente). Conta de destino com R$ 0,00. Executar fora do horário das 00h às 03h59. O valor de R$ 80,00 é maior que R$ 75,96 de propósito, para não cair na regra 7c e testar só a regra 7b.

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 80.00, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-36" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"TRANSFERENCIA"`, `valor` = `80.00`, `contaOrigem` = número da conta de origem, `contaDestino` = número da conta de destino.
2. A transferência **não** é bloqueada. O destino passa a ter R$ 80,00 e a origem fica com R$ 6,00.

---

### CT-37 – Transferir com 15 operações anteriores em 24h (fluxo de borda)
**Regra coberta:** Regra 7b – Antifraude: bloquear quando a conta de origem já fez mais de 14 operações nas últimas 24 horas

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 100,00 e **15 saques de R$ 1,00 feitos nas últimas 24 horas** (a collection faz esses saques automaticamente). Conta de destino com R$ 0,00. Executar fora do horário das 00h às 03h59. O valor de R$ 80,00 é maior que R$ 75,96 de propósito, para não cair na regra 7c e testar só a regra 7b.

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 80.00, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-37" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "Transação bloqueada pelo antifraude: Quantidade de operações em 24 horas acima do normal."
2. O saldo da origem **não muda** (R$ 85,00) e o destino continua R$ 0,00.

---

### CT-38 – Transferir R$ 75,96 com 10 operações anteriores em 24h (fluxo de borda)
**Regra coberta:** Regra 7c – Antifraude: bloquear valor até R$ 75,96 quando a conta de origem já fez 10 ou mais operações nas últimas 24 horas

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 100,00 e **10 saques de R$ 1,00 feitos nas últimas 24 horas** (a collection faz esses saques automaticamente). Conta de destino com R$ 0,00. Executar fora do horário das 00h às 03h59.

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 75.96, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-38" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `400 Bad Request`, erro "Violação de regra de negócio" e mensagem "Transação bloqueada pelo antifraude: Muitas operações de valor baixo em 24 horas, padrão de teste de golpe."
2. O saldo da origem **não muda** (R$ 90,00) e o destino continua R$ 0,00.

> Bug nº 9 (texto "valor baixp") corrigido em 09/12.

---

### CT-39 – Transferir R$ 75,97 com 10 operações anteriores em 24h (fluxo de borda)
**Regra coberta:** Regra 7c – Antifraude: bloquear valor até R$ 75,96 quando a conta de origem já fez 10 ou mais operações nas últimas 24 horas

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 100,00 e **10 saques de R$ 1,00 feitos nas últimas 24 horas** (a collection faz esses saques automaticamente). Conta de destino com R$ 0,00. Executar fora do horário das 00h às 03h59.

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 75.97, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-39" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"TRANSFERENCIA"`, `valor` = `75.97`, `contaOrigem` = número da conta de origem, `contaDestino` = número da conta de destino.
2. A transferência **não** é bloqueada. O destino passa a ter R$ 75,97.

---

### CT-40 – Transferir R$ 75,96 com 9 operações anteriores em 24h (fluxo de borda)
**Regra coberta:** Regra 7c – Antifraude: bloquear valor até R$ 75,96 quando a conta de origem já fez 10 ou mais operações nas últimas 24 horas

**Pré-condição:** Sistema rodando em `localhost:8080`. Conta de origem com saldo de R$ 100,00 e **9 saques de R$ 1,00 feitos nas últimas 24 horas** (a collection faz esses saques automaticamente). Conta de destino com R$ 0,00. Executar fora do horário das 00h às 03h59.

**Dados de entrada:**
```json
{"tipo": "TRANSFERENCIA", "valor": 75.96, "contaOrigem": "<número da conta de origem>", "contaDestino": "<número da conta de destino>"}
```

**Passos:**
1. Abrir o request "CT-40" no Postman.
2. Conferir o método `POST` e a URL `/transacoes`.
3. Clicar em **Send**.
4. Consultar a conta de origem com `GET /contas/{id}` e conferir o campo `saldo`.
5. Consultar a conta de destino com `GET /contas/{id}` e conferir o campo `saldo`.

**Resultado esperado:**
1. Status `201 Created`. O corpo traz a transação com `id` e `dataHora` preenchidos, `tipo` = `"TRANSFERENCIA"`, `valor` = `75.96`, `contaOrigem` = número da conta de origem, `contaDestino` = número da conta de destino.
2. A transferência **não** é bloqueada. O destino passa a ter R$ 75,96.

---
## Resultado da execução – 09/12/2026, 12h34 (Postman Runner)

**Ambiente:** branch `ivyh/regra-antifraude` (com as correções de integração), `localhost:8080`, H2 em memória.
**Resumo:** 44 requests, 128 verificações: **116 passaram e 12 falharam**, concentradas em 5 CTs:

| CT | Resultado | Motivo | Ação |
|---|---|---|---|
| CT-03 | ❌ Falhou (400) | O DTO recusa CPF com pontuação (suspeita de bug nº 1 confirmada). | Equipe decidir a regra: aceitar pontuação (ajustar o `@Pattern`) ou recusar (ajustar o esperado do CT). |
| CT-22 | ❌ Falhou (400) | O enum usa `POUPANÇA` com Ç (bug nº 14). O novo `handleJsonInvalido` respondeu 400 corretamente. | Renomear o enum para `POUPANCA`. |
| CT-33 | ⏰ Falhou (201) | Executado às 12h34, fora da janela da madrugada (00h às 03h59). Comportamento correto para o horário. | Executar entre 00h e 03h59. A Rebeca já validou o bloqueio de madrugada manualmente (R$ 600,00 bloqueado às 01h38). |
| CT-36 | 🔧 Falhou (400) | **Erro no caso de teste:** com 14 operações e valor R$ 50,00, a transferência caiu na regra 7c (10 ou mais operações e valor até R$ 75,96). O sistema estava certo. | Caso corrigido: valor alterado para R$ 80,00 (CT-36 e CT-37), isolando a regra 7b. |
| CT-38 | ❌ Falhou (mensagem) | Erro de digitação "valor baixp" na mensagem do antifraude (suspeita de bug nº 9 confirmada). O bloqueio em si funcionou. | Corrigir o texto no `AntifraudeService`. |

Todos os demais CTs passaram, incluindo a validação de maioridade (CT-09 e CT-10), os saques nas bordas do saldo (CT-13 a CT-16), a transferência com débito e crédito corretos (CT-29) e as regras de quantidade do antifraude (CT-37, CT-39 e CT-40).

## Testes automatizados

O projeto tem duas camadas de testes automatizados. Elas se complementam: uma testa a API de fora, como uma cliente usaria; a outra testa o front-end por dentro, peça por peça.

### Camada 1 – Testes de API no Postman (caixa-preta)

- **Onde:** `docs/Elas4Bank.postman_collection.json`
- **Como rodar:** com o Spring rodando, Postman → collection → **Run collection**.
- **Tamanho:** 44 requests e 128 verificações, cobrindo os 40 CTs deste documento.
- **Como funciona:** cada request tem duas partes de script.
  - **Pre-request (antes):** cria a própria massa de dados (cliente, conta, depósito e, na antifraude, as operações anteriores). Assim cada teste é independente.
  - **Tests / Post-response (depois):** confere o status HTTP, o título do erro, a mensagem e o saldo das contas (consultado com `GET /contas/{id}`).

### Camada 2 – Testes do front-end (Vitest + Testing Library)

- **Onde:** pasta `frontend/src`, nos arquivos terminados em `.test.ts` e `.test.tsx`.
- **Como rodar:** `cd frontend`, `npm install` (só na primeira vez) e `npm test`.
- **Tamanho:** 20 testes em 4 arquivos.

| Arquivo | Tipo | O que verifica | Técnica |
|---|---|---|---|
| `utils/validacao.test.ts` (9 testes) | Unitário | CPF válido com e sem pontuação; recusa dígito verificador errado, tamanho errado, números repetidos e letras (passaporte). Maioridade: 17 anos e 364 dias é menor, 18 anos hoje é maior; data no futuro é recusada. Valor: aceita R$ 0,01, recusa zero, negativo, texto e meio centavo (3 casas decimais). Número da conta com exatamente 6 dígitos. | Partição de equivalência e valor limite (os mesmos CTs da API, agora no front) |
| `utils/formatacao.test.ts` (4 testes) | Unitário | Máscara de CPF enquanto digita; CPF mascarado para exibição (LGPD: `***.982.247-**`); nome resumido guardado no navegador; leitura de valores no formato brasileiro (`1.234,56`). | Testes de transformação de dados |
| `api/http.test.ts` (4 testes) | Unitário com *mock* | Resposta de sucesso; conversão do `ErroRespostaDTO` em erro com título, mensagem e detalhes; reconhecimento do bloqueio do antifraude e extração do motivo; API fora do ar. | *Mock* do `fetch`: simula as respostas da API sem precisar do servidor |
| `pages/Operacoes.test.tsx` (3 testes) | Componente (tela) | A tela valida os campos **antes** de chamar a API; o alerta do antifraude aparece quando a transferência é bloqueada; o JSON enviado segue exatamente o formato do `TransacaoRequestDTO`. | Simulação da usuária (clicar, digitar) com Testing Library |

### Camada 3 – Testes do back-end (JUnit 5 + Mockito)

- **Onde:** `src/test/java/com/example/elas4bank`
- **Como rodar:** no IntelliJ, botão direito na pasta `src/test/java` → **Run 'All Tests'**, ou no terminal `mvn test`.
- **Tamanho:** 21 testes em 5 classes. Os testes de serviço usam **Mockito** para simular os repositórios, então rodam em milissegundos e sem banco de dados.

| Classe | O que verifica |
|---|---|
| `AntifraudeServiceTest` (6) | As três regras nos valores limite: R$ 327,15 contra R$ 327,16 na madrugada; 03h59 contra 04h00; 14 contra 15 operações; R$ 75,96 contra R$ 75,97 e 9 contra 10 operações. |
| `ClienteServiceTest` (5) | Maioridade (18 anos hoje é aceito, 17 anos e 364 dias é recusado), CPF e e-mail duplicados, CPF gravado só com números, data de nascimento gravada. |
| `ContaServiceTest` (2) | Agência, tipo e titular gravados; número de 6 dígitos sem repetir; saldo inicial zero. |
| `TransacaoServiceTest` (7) | Saque igual ao saldo e um centavo acima; transferência debita e credita; mesma conta; conta inexistente; bloqueio do antifraude sem mexer nos saldos; depósito e saque não passam pelo antifraude. |
| `Elas4bankApplicationTests` (1) | A aplicação inteira sobe (usa `src/test/resources/application.properties`, com banco em memória e chave falsa da IA). |

### Resultado da execução – 09/12/2026, 14h56 (depois do merge com a `main` da Rebeca)

| Camada | Resultado |
|---|---|
| JUnit (back-end) | **21 de 21** passaram |
| Vitest (front-end) | **20 de 20** passaram |
| Postman (API, rodado com Newman contra o sistema de verdade) | **122 de 128** verificações passaram. As 6 falhas estão em 2 CTs: **CT-03** (CPF formatado, bug nº 1 aguardando decisão da equipe) e **CT-33** (regra da madrugada, executado às 14h56, fora da janela das 00h às 03h59). |

## Bugs e melhorias encontrados

| # | Onde | O que foi visto | Impacto | CT relacionado |
|---|---|---|---|---|
| 1 | `ClienteRequestDTO` x `ClienteService` | O `@Pattern("\\d{11}")` recusa CPF com pontuação antes de o service limpar os pontos. O `replaceAll` nunca recebe CPF formatado. | CPF formatado é recusado, embora o service tenha sido feito para aceitar. | CT-03 |
| 2 | `ClienteService.cadastrar` | Não existe validação de maioridade. | Menores de 18 anos conseguem abrir conta. **✅ Corrigido (Ivyh): validação com `Period.between` no `ClienteService`.** | CT-09 |
| 3 | `ClienteService.cadastrar` | A data de nascimento não é atribuída à cliente antes de salvar (`setDataNascimento` não é chamado). | A resposta pode trazer `dataNascimento` nulo, e a maioridade não poderia ser checada depois. **✅ Corrigido (Ivyh).** | CT-01, CT-10 |
| 4 | `GlobalExceptionHandler.handleRegraNegocio` | A resposta HTTP é `400`, mas o campo `status` do corpo é preenchido com `404` (`NOT_FOUND`). | Status inconsistente entre o cabeçalho e o corpo do erro. O mesmo acontecia no `handleErroGeral` (500 na resposta, 404 no corpo). **✅ Corrigido (Ivyh) nos dois métodos.** | CT-02, CT-14 |
| 5 | `TransacaoService` x `TransacaoRequestDTO` | Na `main` de 08/12 (23h36), o service chamava `dto.contaOrigemId()` e `dto.contaDestinoId()`, mas o DTO tinha `contaOrigem` e `contaDestino`, e o projeto não compilava. | Bloqueava todos os testes de transação.  **✅ Corrigido (Ivyh, integração): o service passou a usar `contaOrigem`/`contaDestino` (número da conta) com `findByNumeroConta`.** | CT-13 a CT-20 |
| 6 | `TransacaoResponseDTO` x `Transacao` | O DTO chama `t.getStatus()`, mas o campo `status` não existe na entidade `Transacao`. | Erro de compilação. **✅ Corrigido (Ivyh, integração): o campo `status` da resposta passou a ser `"CONCLUIDA"` (só transações aprovadas são salvas).** | CT-13, CT-15, CT-16 |
| 7 | `TransacaoService.obterContaAtiva` | A mensagem é montada como `"A conta" + papel + " está bloqueada."` sem espaço depois de "conta". | A mensagem sai como "A contade origem está bloqueada." **✅ Corrigido (Ivyh, integração).** | Conta bloqueada (CT a criar) |
| 8 | `ContaService.criar` | Só grava cliente e número da conta. `agencia` e `tipoConta` enviados no JSON não são atribuídos à conta. | Como `tipoConta` é `nullable = false` na entidade, **toda** abertura de conta falharia com erro `500`. **✅ Corrigido (Ivyh): `setAgencia` e `setTipoConta` no `ContaService`.** | CT-21, CT-22 e todos os CTs que criam conta |
| 9 | `AntifraudeService.avaliar` | Erro de digitação na mensagem: "valor baixp". | Mensagem errada para a cliente. **✅ Corrigido em 09/12 (texto "valor baixo").** | CT-38 |
| 10 | `TransacaoService.verificarFraude` (melhoria) | Usa `LocalDateTime.now()` direto. Não dá para testar a regra da madrugada fora desse horário. | Testes da madrugada só rodam entre 00h e 03h59. Sugestão: receber o horário por um `Clock` injetável. | CT-33 a CT-35 |
| 11 | `AntifraudeService` x árvore do Projeto 3 (observação) | Regras simplificadas em relação à árvore treinada (sem idade da conta de destino e sem categoria). | Comportamento diferente do modelo apresentado no Projeto 3. | CT-33 a CT-40 |
| 12 | `GlobalExceptionHandler` (melhoria) | Não trata `HttpMessageNotReadableException` (JSON inválido ou enum inexistente). | O `@ExceptionHandler(Exception.class)` capturava esses casos e respondia `500`. **✅ Corrigido (Ivyh): novo `handleJsonInvalido`, que responde `400` "Requisição inválida".** | CT-23 |
| 13 | Entidade `Conta`, campo `agencia` | `@Column(nullable = false, unique = true)` com valor padrão `"0001"`. A agência está marcada como **única**. | **Bloqueante:** só é possível criar **uma** conta com a agência 0001. A segunda conta falha com erro `500`, o que impede transferências (precisam de duas contas). Correção: remover `unique = true` da agência. | CT-21, CT-22 e CT-29 a CT-40 |
| 14 | Enum `TipoConta` x `ContaRequestDTO` | O enum está escrito `POUPANÇA` (com Ç), mas a mensagem de validação orienta a enviar `POUPANCA`. | Quem segue a mensagem e envia `"POUPANCA"` recebe `400` "Requisição inválida": não é possível abrir conta poupança pelo valor documentado. Correção: renomear o enum para `POUPANCA`. **Encontrado na execução de 09/12.** **✅ Corrigido pela Rebeca em 09/12: enum renomeado para `POUPANCA`.** | CT-22 |
| 15 | `AssistenteService.perguntar` | Calculava o id da sessão padrão (`idSessao`), mas usava a variável original (`conversaId`) na memória do chat. | Conversa sem id poderia não ter memória. **✅ Corrigido em 09/12.** | Eva |

---

## Fora do escopo
- Cadastro de cliente estrangeira **sem** CPF: o sistema exige CPF.
- Cheque especial / limite de crédito: a regra não permite saldo negativo.
