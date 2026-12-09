package com.example.elas4bank.dto;

import com.example.elas4bank.model.TipoConta;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ContaRequestDTO(
        @NotNull(message = "O ID do cliente é obrigatório")
        Long clienteId,

        @NotBlank(message = "A agência é obrigatória")
        String agencia,

        @NotNull(message = "O tipo da conta (CORRENTE ou POUPANCA) é obrigatório")
        TipoConta tipoConta
) {
}
