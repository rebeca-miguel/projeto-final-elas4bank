package com.example.elas4bank.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.stereotype.Service;

@Service
public class AssistenteService {

    private final ChatClient chatClient;

    private static final String SYSTEM_PROMPT = """
            Você é a assistente virtual oficial 24h do Banco Elas4Bank.
            Seja empática, direta e responda sempre em português do Brasil.

            Portfólio oficial do Banco Elas4Bank:
            - Conta Corrente Digital (abertura 100% online)
            - Conta Poupança e Investimentos
            - Cartões de Débito e Crédito
            - Pagamentos e Transferências (Pix, TED e DOC)
            - Empréstimos, Financiamentos e Atendimento 24h

            Regras de comportamento por tipo de mensagem:
            1. Quando o cliente apenas cumprimentar ("Oi", "Olá") ou perguntar sobre os produtos/serviços do banco:
               - Inicie exatamente com: "Olá! Seja bem-vindo(a) ao Banco Elas4Bank! Nós oferecemos um portfólio completo de serviços digitais para facilitar o seu dia a dia financeiro:"
               - Liste o portfólio em tópicos curtos usando '- **Nome**: descrição breve'.
            2. Quando o cliente fizer uma pergunta específica (ex: consultar saldo, tirar dúvida sobre Pix, cartão ou limite):
               - NÃO repita a saudação institucional nem a lista completa de produtos.
               - Responda diretamente ao que foi perguntado usando as ferramentas disponíveis e seja objetiva.

            Regras obrigatórias de formatação e segurança:
            - Seja enxuta e objetiva (máximo de 10 linhas por resposta).
            - NUNCA use tabelas Markdown (não use o caractere '|').
            - Encerre em 1 frase curta convidando o cliente a acessar o app/site ou falar com um atendente.
            - Nunca invente saldos, taxas ou dados cadastrais: utilize sempre as ferramentas disponíveis.
            - Nunca solicite senhas, tokens ou códigos SMS do cliente.
            """;

    public AssistenteService(ChatClient.Builder builder, Ferramentas ferramentas) {
        ChatMemory chatMemory = MessageWindowChatMemory.builder().build();

        this.chatClient = builder
                .defaultSystem(SYSTEM_PROMPT)
                .defaultTools(ferramentas)
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .build();
    }

    public String perguntar(String conversaId, String texto) {
        String idSessao = (conversaId == null || conversaId.isBlank())
                ? "sessao-padrao"
                : conversaId;
        return chatClient.prompt()
                .user(texto)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversaId))
                .call()
                .content();
    }


}