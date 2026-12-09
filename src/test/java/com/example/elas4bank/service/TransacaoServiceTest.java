package com.example.elas4bank.service;

import com.example.elas4bank.dto.TransacaoRequestDTO;
import com.example.elas4bank.dto.TransacaoResponseDTO;
import com.example.elas4bank.exception.RecursoNaoEncontradoException;
import com.example.elas4bank.exception.RegraNegocioException;
import com.example.elas4bank.model.Conta;
import com.example.elas4bank.model.TipoTransacao;
import com.example.elas4bank.model.Transacao;
import com.example.elas4bank.repository.ContaRepository;
import com.example.elas4bank.repository.TransacaoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Regras de saldo e de transferência (Cenários 3, 5, 6 e 7 dos casos de teste). */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("TransacaoService – saldo, transferência e antifraude")
class TransacaoServiceTest {

    @Mock
    private TransacaoRepository transacaoRepository;

    @Mock
    private ContaRepository contaRepository;

    @Mock
    private AntifraudeService antifraudeService;

    @InjectMocks
    private TransacaoService service;

    private Conta origem;
    private Conta destino;

    private static Conta conta(long id, String numero, String saldo) {
        Conta c = new Conta();
        c.setId(id);
        c.setNumeroConta(numero);
        c.setSaldo(new BigDecimal(saldo));
        return c;
    }

    @BeforeEach
    void preparar() {
        origem = conta(1L, "078884", "100.00");
        destino = conta(2L, "421076", "0.00");
        when(contaRepository.findByNumeroConta("078884")).thenReturn(Optional.of(origem));
        when(contaRepository.findByNumeroConta("421076")).thenReturn(Optional.of(destino));
        when(contaRepository.findByNumeroConta("999999")).thenReturn(Optional.empty());
        when(transacaoRepository.save(any(Transacao.class))).thenAnswer(inv -> inv.getArgument(0));
        when(transacaoRepository.countByContaOrigemIdAndDataHoraAfter(anyLong(), any())).thenReturn(0L);
        when(antifraudeService.avaliar(any(), any(), any())).thenReturn(Optional.empty());
    }

    private TransacaoRequestDTO saque(String valor) {
        return new TransacaoRequestDTO(TipoTransacao.SAQUE, new BigDecimal(valor), null, "078884", null);
    }

    private TransacaoRequestDTO transferencia(String valor, String para) {
        return new TransacaoRequestDTO(TipoTransacao.TRANSFERENCIA, new BigDecimal(valor), null, "078884", para);
    }

    @Test
    @DisplayName("CT-13: saque igual ao saldo é aceito e zera a conta")
    void saqueIgualAoSaldo() {
        TransacaoResponseDTO r = service.processar(saque("100.00"));

        assertThat(origem.getSaldo()).isEqualByComparingTo("0.00");
        assertThat(r.status()).isEqualTo("CONCLUIDA");
    }

    @Test
    @DisplayName("CT-14: saque um centavo acima do saldo é recusado e o saldo não muda")
    void saqueUmCentavoAcima() {
        assertThatThrownBy(() -> service.processar(saque("100.01")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Saldo insuficiente.");
        assertThat(origem.getSaldo()).isEqualByComparingTo("100.00");
        verify(transacaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("CT-29: transferência debita a origem e credita o destino")
    void transferenciaMovimentaAsDuasContas() {
        service.processar(transferencia("30.00", "421076"));

        assertThat(origem.getSaldo()).isEqualByComparingTo("70.00");
        assertThat(destino.getSaldo()).isEqualByComparingTo("30.00");
    }

    @Test
    @DisplayName("CT-31: transferência para a própria conta é recusada")
    void transferenciaParaAMesmaConta() {
        assertThatThrownBy(() -> service.processar(transferencia("30.00", "078884")))
                .hasMessage("A conta de origem e a de destino devem ser diferentes.");
        assertThat(origem.getSaldo()).isEqualByComparingTo("100.00");
    }

    @Test
    @DisplayName("CT-32: transferência para conta inexistente é recusada")
    void transferenciaParaContaInexistente() {
        assertThatThrownBy(() -> service.processar(transferencia("30.00", "999999")))
                .isInstanceOf(RecursoNaoEncontradoException.class)
                .hasMessage("Conta de destino não encontrada: 999999");
        assertThat(origem.getSaldo()).isEqualByComparingTo("100.00");
    }

    @Test
    @DisplayName("Antifraude: transferência bloqueada não movimenta nenhuma conta")
    void transferenciaBloqueadaPeloAntifraude() {
        when(antifraudeService.avaliar(any(), any(), any())).thenReturn(Optional.of("motivo de teste"));

        assertThatThrownBy(() -> service.processar(transferencia("50.00", "421076")))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Transação bloqueada pelo antifraude: motivo de teste");
        assertThat(origem.getSaldo()).isEqualByComparingTo("100.00");
        assertThat(destino.getSaldo()).isEqualByComparingTo("0.00");
    }

    @Test
    @DisplayName("Depósito e saque não passam pelo antifraude")
    void antifraudeSoParaTransferencia() {
        service.processar(new TransacaoRequestDTO(TipoTransacao.DEPOSITO, new BigDecimal("10.00"), null, null, "421076"));
        service.processar(saque("10.00"));

        verify(antifraudeService, never()).avaliar(any(), any(), any());
    }
}
