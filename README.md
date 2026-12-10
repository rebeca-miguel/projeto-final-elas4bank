# 🏦 Banco Elas4Bank — Plataforma Bancária Full-Stack Inteligente & Antifraude

> **Tecnologia que transforma, confiança que conecta**  
> Projeto Final · **Equipe 05** · **ElasTech (4ª Edição — SoulCode Academy & PagBank)**

Plataforma bancária digital completa (**Full-Stack**) que integra uma API RESTful em **Java 21 e Spring Boot** a uma interface web moderna em **React, TypeScript e Vite**. O sistema reúne operações bancárias reais (clientes, contas, transações, Pix e cartões de débito/crédito), um **Motor Antifraude** em tempo real inspirado em Machine Learning e a **Eva**, assistente virtual 24h com **Inteligência Artificial Generativa (Spring AI + Groq)** e acesso a ferramentas em tempo real (`@Tool`).

## 🌐 Acesso à Aplicação & Repositórios

- **Aplicação Online (Deploy Render):** [https://projeto-final-elas4bank.onrender.com](https://projeto-final-elas4bank.onrender.com)
- **Repositório Full-Stack Unificado:** [`projeto-final-elas4bank`](https://github.com/rebeca-miguel/projeto-final-elas4bank)
- **Repositório Back-end (Java 21 + Spring Boot):** [`elas4bank-backend`](https://github.com/rebeca-miguel/elas4bank-backend)
- **Repositório Front-end (React + TypeScript + Vite):** [`elas4bank-frontend`](https://github.com/rebeca-miguel/elas4bank-frontend)
- 

## 🚀 Tecnologias Utilizadas

### Back-end & Inteligência Artificial
- **Linguagem & Framework:** Java 21, Spring Boot 3 (Spring Web, Spring Data JPA, Bean Validation)
- **IA Generativa (Assistente Eva):** Spring AI integrado à API **Groq** (`LLM` + *Function Calling* via `@Tool` + memória conversacional com `MessageWindowChatMemory`)
- **Motor Antifraude & Machine Learning:** Análise contextual em tempo real cruzando saldo, horário, canal, localização e histórico do cliente, baseada nas regras aprendidas pelo modelo Random Forest (`Python / Pandas / joblib`)
- **Banco de Dados:** H2 Database (persistido em disco local `./data/elas4bankdb`)
- **Testes Automatizados:** JUnit 5 e Mockito
- **Build & Gerenciamento:** Maven (`mvnw`)

### Front-end & Deploy
- **Interface Web (SPA):** React 19, TypeScript, Vite, React Router DOM
- **Estilização & Ícones:** CSS modularizado e Tabler Icons (`@tabler/icons-react`)
- **Testes de Front-end:** Vitest e Testing Library
- **Infraestrutura / Cloud:** Deploy unificado em produção no **Render** (o Spring Boot serve diretamente os estáticos compilados do React em `src/main/resources/static/`)

---

## 🏗️ Arquitetura do Projeto Unificado

```text
elas4bank/
├── frontend/                        # Aplicação Web SPA (React + TypeScript + Vite)
│   ├── src/
│   │   ├── api/                     # Cliente HTTP, serviços REST e tipagens TypeScript
│   │   ├── components/              # Layout, cabeçalho, navegação e feedback de status
│   │   ├── pages/                   # Início, Cadastrar Cliente, Abrir Conta, Operações, Cartões, Extrato e Eva
│   │   ├── styles/                  # Estilos globais e identidade visual Elas4Bank
│   │   └── utils/                   # Formatação (moeda, CPF, data/hora) e validações
│   └── package.json
├── src/
│   ├── main/
│   │   ├── java/com/example/elas4bank/
│   │   │   ├── controller/          # Endpoints REST (/clientes, /contas, /transacoes, /cartoes, /api/antifraude, /assistente)
│   │   │   ├── service/             # Regras de negócio, Antifraude, Assistente Eva e Ferramentas (@Tool)
│   │   │   ├── repository/          # Persistência com Spring Data JPA
│   │   │   ├── model/               # Entidades Cliente, Conta, Transacao e Cartao
│   │   │   ├── dto/                 # Contratos de entrada e saída (Requests / Responses)
│   │   │   └── exception/           # Tratamento global de erros e validações
│   │   └── resources/
│   │       ├── static/              # Bundle de produção do Front-end servido pelo Spring Boot
│   │       └── application.properties
│   └── test/
│       └── java/com/example/elas4bank/
│           └── service/             # Testes unitários (JUnit 5 + Mockito)
└── pom.xml
