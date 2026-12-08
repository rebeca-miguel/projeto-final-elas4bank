package com.example.elas4bank.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record TransferenciaRequestDTO(
        @NotBlank(message = "A conta de origem é obrigatória")
        String numeroContaOrigem,

        @NotBlank(message = "A conta de destino é obrigatória")
        String numeroContaDestino,

        @NotNull(message = "O valor é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor da transferência deve ser maior que zero")
        BigDecimal valor,

        String descricao
) {
}
