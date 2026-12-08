package com.example.elas4bank.dto;

import com.example.elas4bank.model.Conta;
import com.example.elas4bank.model.TipoConta;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ContaResponseDTO(
        Long id,
        String numeroConta,
        String agencia,
        TipoConta tipoConta,
        BigDecimal saldo,
        LocalDateTime dataAbertura,
        Long clienteId,
        String nomeCliente
) {
    public static ContaResponseDTO fromEntity(Conta conta) {
        return new ContaResponseDTO(
                conta.getId(),
                conta.getNumeroConta(),
                conta.getAgencia(),
                conta.getTipoConta(),
                conta.getSaldo(),
                conta.getDataAbertura(),
                conta.getCliente().getId(),
                conta.getCliente().getNome()
        );
    }
}
