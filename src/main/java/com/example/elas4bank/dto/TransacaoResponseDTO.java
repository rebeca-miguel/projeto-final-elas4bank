package com.example.elas4bank.dto;

import com.example.elas4bank.model.TipoTransacao;
import com.example.elas4bank.model.Transacao;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransacaoResponseDTO(
        Long id,
        TipoTransacao tipo,
        BigDecimal valor,
        LocalDateTime dataHora,
        String descricao,
        String status,
        String contaOrigem,
        String contaDestino
) {

    public static TransacaoResponseDTO fromEntity(Transacao t) {
        return new TransacaoResponseDTO(
                t.getId(),
                t.getTipo(),
                t.getValor(),
                t.getDataHora(),
                t.getDescricao(),
                t.getStatus(),
                t.getContaOrigem() != null ? t.getContaOrigem().getNumeroConta() : null,
                t.getContaDestino() != null ? t.getContaDestino().getNumeroConta() : null
        );
    }
}
