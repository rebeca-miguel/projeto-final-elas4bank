package com.example.elas4bank.dto;

public record AnaliseFraudeResponseDTO(
        String statusRisco,
        Integer scoreRisco,
        String justificativa,
        String recomendacaoAcao
) {}
