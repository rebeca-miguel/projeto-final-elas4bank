package com.example.elas4bank.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Regras do antifraude (limites aprendidos pela árvore de decisão do Projeto 3).
 * Cada par de testes fica em cima de um valor limite: um lado bloqueia, o outro aprova.
 */
@DisplayName("AntifraudeService – valores limite das regras")
class AntifraudeServiceTest {

    private final AntifraudeService antifraude = new AntifraudeService();

    private static final LocalDateTime MADRUGADA = LocalDateTime.of(2026, 12, 9, 1, 38);
    private static final LocalDateTime TARDE = LocalDateTime.of(2026, 12, 9, 14, 0);

    private Optional<String> avaliar(LocalDateTime hora, String valor, long operacoes24h) {
        return antifraude.avaliar(hora, new BigDecimal(valor), operacoes24h);
    }

    @Test
    @DisplayName("7a: bloqueia R$ 327,16 na madrugada")
    void bloqueiaValorAcimaDoLimiteNaMadrugada() {
        assertThat(avaliar(MADRUGADA, "327.16", 0)).hasValueSatisfying(m -> assertThat(m).contains("madrugada"));
    }

    @Test
    @DisplayName("7a: aprova R$ 327,15 na madrugada (no limite)")
    void aprovaValorNoLimiteNaMadrugada() {
        assertThat(avaliar(MADRUGADA, "327.15", 0)).isEmpty();
    }

    @Test
    @DisplayName("7a: madrugada vai até 03h59; às 04h00 o valor alto é aprovado")
    void aprovaValorAltoForaDaMadrugada() {
        assertThat(avaliar(LocalDateTime.of(2026, 12, 9, 3, 59), "500.00", 0)).isPresent();
        assertThat(avaliar(LocalDateTime.of(2026, 12, 9, 4, 0), "500.00", 0)).isEmpty();
    }

    @Test
    @DisplayName("7b: aprova com 14 operações e bloqueia com 15")
    void limiteDeQuantidadeDeOperacoes() {
        assertThat(avaliar(TARDE, "80.00", 14)).isEmpty();
        assertThat(avaliar(TARDE, "80.00", 15)).hasValue("Quantidade de operações em 24 horas acima do normal.");
    }

    @Test
    @DisplayName("7c: bloqueia R$ 75,96 com 10 operações")
    void bloqueiaValorBaixoRepetido() {
        assertThat(avaliar(TARDE, "75.96", 10))
                .hasValue("Muitas operações de valor baixo em 24 horas, padrão de teste de golpe.");
    }

    @Test
    @DisplayName("7c: aprova R$ 75,97 com 10 operações e R$ 75,96 com 9 operações")
    void aprovaForaDaRegraDeValorBaixo() {
        assertThat(avaliar(TARDE, "75.97", 10)).isEmpty();
        assertThat(avaliar(TARDE, "75.96", 9)).isEmpty();
    }
}
