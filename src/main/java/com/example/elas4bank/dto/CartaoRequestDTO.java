package com.example.elas4bank.dto;

import com.example.elas4bank.model.TipoCartao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record CartaoRequestDTO(
        @NotBlank(message = "O número da conta é obrigatório")
        String numeroConta,

        @NotNull(message = "O tipo do cartão (CREDITO ou DEBITO) é obrigatório")
        TipoCartao tipoCartao,

        @NotNull(message = "O limite é obrigatório")
        @PositiveOrZero(message = "O limite não pode ser negativo")
        BigDecimal limite
) {}