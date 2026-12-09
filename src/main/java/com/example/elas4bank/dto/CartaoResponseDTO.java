package com.example.elas4bank.dto;

import com.example.elas4bank.model.Cartao;
import com.example.elas4bank.model.TipoCartao;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CartaoResponseDTO(
        Long id,
        String numeroCartao,
        TipoCartao tipoCartao,
        String nomeTitular,
        LocalDate validade,
        String cvv,
        BigDecimal limite,
        boolean bloqueado,
        String numeroConta
) {
    public static CartaoResponseDTO fromEntity(Cartao cartao) {
        return new CartaoResponseDTO(
                cartao.getId(),
                cartao.getNumeroCartao(),
                cartao.getTipoCartao(),
                cartao.getNomeTitular(),
                cartao.getValidade(),
                cartao.getCvv(),
                cartao.getLimite(),
                cartao.isBloqueado(),
                cartao.getConta().getNumeroConta()
        );
    }
}