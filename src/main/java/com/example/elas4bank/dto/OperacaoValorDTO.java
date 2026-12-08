package com.example.elas4bank.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record OperacaoValorDTO(
        @NotBlank(message = "O número da conta é obrigatório")
        String numeroConta,

        @NotNull(message = "O número da conta é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor da operação deve ser maior que zero")
        BigDecimal valor,

        String descricao
) {}
