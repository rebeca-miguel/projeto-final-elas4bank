package com.example.elas4bank.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.Max;
import java.math.BigDecimal;

public record AnaliseFraudeRequestDTO(
        @NotBlank(message = "O número da conta é obrigatório")
        String numeroConta,

        @NotNull(message = "O valor da transação é obrigatório")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero")
        BigDecimal valor,

        @NotBlank(message = "A cidade/localização da transação é obrigatória")
        String localizacao,

        @NotBlank(message = "O dispositivo ou canal(APP, WEB, ATM) é obrigatório")
        String canal,

        @Min(value = 0, message = "A hora deve ser entre 0 e 23")
        @Max(value = 23, message = "A hora deve ser entre 0 e 23")
        Integer horaTransacao
) {
}
