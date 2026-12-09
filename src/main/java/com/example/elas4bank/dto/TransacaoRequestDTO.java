package com.example.elas4bank.dto;

import com.example.elas4bank.model.TipoTransacao;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record TransacaoRequestDTO(
        @NotNull(message = "O tipo da transação é obrigatório")
        TipoTransacao tipo,

        @NotNull(message = "O valor é obrigatório")
        @Positive(message = "O valor da transação deve ser maior que zero")
        BigDecimal valor,

        String descricao,

        String contaOrigem,

        String contaDestino
) {}

