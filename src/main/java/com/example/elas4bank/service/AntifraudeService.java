package com.example.elas4bank.service;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AntifraudeService {

    private static final BigDecimal VALOR_ALTO_MADRUGADA = new BigDecimal("327.15");
    private static final BigDecimal VALOR_BAIXO_REPETIDO = new BigDecimal("75.96");

    public Optional<String> avaliar (LocalDateTime dataHora, BigDecimal valor, Long transacoes24h){
        boolean madrugada = dataHora.getHour() <=3;

        if (madrugada && valor.compareTo(VALOR_ALTO_MADRUGADA) > 0) {
            return Optional.of("Transferência de valor alto na madrugada (00h às 03h), padrão típico de golpe.");
        }
        if (transacoes24h > 14){
            return Optional.of("Quantidade de operações em 24 horas acima do normal.");
        }
        if (transacoes24h >= 10 && valor.compareTo(VALOR_BAIXO_REPETIDO) <= 0) {
            return Optional.of("Muitas operações de valor baixp em 24 horas, padrão de teste de golpe.");
        }
        return Optional.empty();
    }
}
