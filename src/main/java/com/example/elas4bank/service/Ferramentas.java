package com.example.elas4bank.service;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Component;

@Component
public class Ferramentas {

    private final ContaService contaService;

    public Ferramentas(ContaService contaService) {
        this.contaService = contaService;
    }

    @Tool(description = "Consulta os detalhes e o saldo atual de uma conta bancária pelo número da conta.")
    public String consultarContaPorNumero(String numeroConta) {
        try {
            var conta = contaService.buscarPorNumero(numeroConta);
            return "Conta " + conta.getNumeroConta() + " (" + conta.getTipoConta() + ") - Saldo atual: R$ " + conta.getSaldo();
        } catch (Exception e) {
            return "Não foi possível localizar a conta " + numeroConta + ". Verifique o número informado.";
        }
    }

    @Tool(description = "Lista as condições resumidas de cartões, Pix, empréstimos, financiamentos e investimentos do Banco Elas.")
    public String consultarCatalogoProdutos() {
        return """
               Portfólio Banco Elas:
               1. Conta Corrente Digital: abertura 100% online, tarifa zero e gestão financeira integrada no app.
               2. Cartões: Débito e Crédito com controle de limite pelo app e proteção antifraude em tempo real.
               3. Transferências e Pagamentos: Pix 24h gratuito, TED e DOC.
               4. Crédito e Investimentos: Empréstimo pessoal, financiamentos e opções de renda fixa/investimentos no app.
               5. Atendimento: Suporte humanizado e assistente virtual 24h.
               """;
    }
}