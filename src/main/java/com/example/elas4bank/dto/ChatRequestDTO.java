package com.example.elas4bank.dto;

import jakarta.validation.constraints.NotBlank;

public record ChatRequestDTO(
        @NotBlank(message = "A mensagem não pode estar vazia")
        String mensagem,

        @NotBlank(message = "O ID da sessão é obrigatório")
        String sessionId
) {}