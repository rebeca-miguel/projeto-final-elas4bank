package com.example.elas4bank.service;

import com.example.elas4bank.dto.AnaliseFraudeRequestDTO;
import com.example.elas4bank.dto.AnaliseFraudeResponseDTO;
import com.example.elas4bank.exception.RecursoNaoEncontradoException;
import com.example.elas4bank.model.Conta;
import com.example.elas4bank.model.Transacao;
import com.example.elas4bank.repository.ContaRepository;
import com.example.elas4bank.repository.TransacaoRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AntifraudeAIService {

    private final ChatClient chatClient;
    private final ContaRepository contaRepository;
    private final TransacaoRepository transacaoRepository;
    private final AntifraudeService antifraudeService;

    public AntifraudeAIService(ChatClient.Builder chatClientBuilder,
                               ContaRepository contaRepository,
                               TransacaoRepository transacaoRepository,
                               AntifraudeService antifraudeService) {
        this.chatClient = chatClientBuilder.build();
        this.contaRepository = contaRepository;
        this.transacaoRepository = transacaoRepository;
        this.antifraudeService = antifraudeService;
    }

    public AnaliseFraudeResponseDTO analisarTransacao(AnaliseFraudeRequestDTO dto) {
        Conta conta = contaRepository.findByNumeroConta(dto.numeroConta())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Conta não encontrada: " + dto.numeroConta()));

        List<Transacao> historico = transacaoRepository
                .findByContaOrigemIdOrContaDestinoIdOrderByDataHoraDesc(conta.getId(), conta.getId());

        LocalDateTime agora = LocalDateTime.now();
        int hora = (dto.horaTransacao() != null) ? dto.horaTransacao() : agora.getHour();
        LocalDateTime dataSimulada = agora.withHour(hora);

        Long transacoes24h = transacaoRepository
                .countByContaOrigemIdAndDataHoraAfter(conta.getId(), agora.minusHours(24));

        // Avalia pelas regras do modelo Random Forest (AntifraudeService)
        Optional<String> alertaRegra = antifraudeService.avaliar(dataSimulada, dto.valor(), transacoes24h);
        String parecerModelo = alertaRegra.orElse("Nenhum gatilho rígido de fraude disparado pelas regras estatísticas.");

        String resumoHistorico = historico.isEmpty()
                ? "Conta sem histórico anterior de transações."
                : historico.stream()
                .limit(5)
                .map(t -> t.getTipo() + " de R$ " + t.getValor() + " em " + t.getDataHora())
                .collect(Collectors.joining("; "));

        String prompt = """
                Você é o sistema especialista de prevenção a fraudes do banco digital Elas4Bank.
                Analise a transação abaixo combinando o resultado do nosso motor de regras (Random Forest) com o contexto comportamental do cliente.

                Resultado do Motor Estatístico (Random Forest):
                - Alerta disparado: %s

                Dados da Conta:
                - Titular: %s
                - Saldo Atual: R$ %s
                - Transações nas últimas 24h: %d
                - Últimas transações: %s

                Dados da Nova Transação:
                - Valor: R$ %s
                - Localização: %s
                - Canal: %s
                - Hora (0-23h): %d

                Regras de saída obrigatórias:
                - statusRisco: BAIXO, MEDIO ou ALTO.
                - scoreRisco: inteiro de 0 a 100.
                - justificativa: explicação objetiva em português (máximo 2 frases).
                - recomendacaoAcao: APROVAR, SOLICITAR_AUTENTICACAO_EXTRA ou BLOQUEAR.
                """.formatted(
                parecerModelo,
                conta.getCliente().getNome(),
                conta.getSaldo(),
                transacoes24h,
                resumoHistorico,
                dto.valor(),
                dto.localizacao(),
                dto.canal(),
                hora
        );

        return chatClient.prompt()
                .user(prompt)
                .call()
                .entity(AnaliseFraudeResponseDTO.class);
    }
}