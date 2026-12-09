package com.example.elas4bank.service;

import com.example.elas4bank.dto.TransacaoRequestDTO;
import com.example.elas4bank.dto.TransacaoResponseDTO;
import com.example.elas4bank.exception.RecursoNaoEncontradoException;
import com.example.elas4bank.exception.RegraNegocioException;
import com.example.elas4bank.model.Conta;
import com.example.elas4bank.model.Transacao;
import com.example.elas4bank.repository.ContaRepository;
import com.example.elas4bank.repository.TransacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TransacaoService {

    private final TransacaoRepository transacaoRepository;
    private final ContaRepository contaRepository;
    private final AntifraudeService antifraudeService;

    public TransacaoService(TransacaoRepository transacaoRepository,
                            ContaRepository contaRepository,
                            AntifraudeService antifraudeService) {
        this.transacaoRepository = transacaoRepository;
        this.contaRepository = contaRepository;
        this.antifraudeService = antifraudeService;
    }

    @Transactional
    public TransacaoResponseDTO processar(TransacaoRequestDTO dto) {
        BigDecimal valor = dto.valor();
        if (valor == null || valor.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RegraNegocioException("O valor deve ser maior que zero.");
        }
        if (dto.tipo() == null) {
            throw new RegraNegocioException("Informe o tipo da transação.");
        }

        Conta origem = null;
        Conta destino = null;

        switch (dto.tipo()) {
            case DEPOSITO -> {
                destino = obterContaAtiva(dto.contaDestino(), "de destino");
                destino.setSaldo(destino.getSaldo().add(valor));
            }
            case SAQUE -> {
                origem = obterContaAtiva(dto.contaOrigem(), "de origem");
                debitar(origem, valor);
            }
            case TRANSFERENCIA -> {
                origem = obterContaAtiva(dto.contaOrigem(), "de origem");
                destino = obterContaAtiva(dto.contaDestino(), "de destino");
                if (origem.getId().equals(destino.getId())) {
                    throw new RegraNegocioException("A conta de origem e a de destino devem ser diferentes.");
                }
                verificarFraude(origem, valor);
                debitar(origem, valor);
                destino.setSaldo(destino.getSaldo().add(valor));
            }
        }

        if (origem != null) contaRepository.save(origem);
        if (destino != null) contaRepository.save(destino);

        Transacao transacao = new Transacao(dto.tipo(), valor, dto.descricao(), origem, destino);
        return TransacaoResponseDTO.fromEntity(transacaoRepository.save(transacao));
    }

    public List<Transacao> extrato(Long contaId) {
        if (!contaRepository.existsById(contaId)) {
            throw new RecursoNaoEncontradoException("Conta não encontrada com ID: " + contaId);
        }
        return transacaoRepository.findByContaOrigemIdOrContaDestinoIdOrderByDataHoraDesc(contaId, contaId);
    }

    private void verificarFraude(Conta origem, BigDecimal valor) {
        LocalDateTime agora = LocalDateTime.now();
        Long transacoes24h = transacaoRepository.countByContaOrigemIdAndDataHoraAfter(origem.getId(), agora.minusHours(24));

        antifraudeService.avaliar(agora, valor, transacoes24h).ifPresent(motivo -> {
            throw new RegraNegocioException("Transação bloqueada pelo antifraude: " + motivo);
        });
    }

    private Conta obterContaAtiva(String numeroConta, String papel) {
        if (numeroConta == null || numeroConta.isBlank()) {
            throw new RegraNegocioException("Informe a conta " + papel + ".");
        }
        Conta conta = contaRepository.findByNumeroConta(numeroConta)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Conta " + papel + " não encontrada: " + numeroConta));
        if (conta.isBloqueada()) {
            throw new RegraNegocioException("A conta " + papel + " está bloqueada.");
        }
        return conta;
    }

    private void debitar(Conta conta, BigDecimal valor) {
        if (conta.getSaldo().compareTo(valor) < 0) {
            throw new RegraNegocioException("Saldo insuficiente.");
        }
        conta.setSaldo(conta.getSaldo().subtract(valor));
    }
}