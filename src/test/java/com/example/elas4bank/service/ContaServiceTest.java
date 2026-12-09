package com.example.elas4bank.service;

import com.example.elas4bank.dto.ContaRequestDTO;
import com.example.elas4bank.model.Cliente;
import com.example.elas4bank.model.Conta;
import com.example.elas4bank.model.TipoConta;
import com.example.elas4bank.repository.ContaRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

/** Abertura de conta (Cenário 4 dos casos de teste). */
@ExtendWith(MockitoExtension.class)
@DisplayName("ContaService – abertura de conta")
class ContaServiceTest {

    @Mock
    private ContaRepository repository;

    @Mock
    private ClienteService clienteService;

    @InjectMocks
    private ContaService service;

    @Test
    @DisplayName("CT-21/CT-22: grava agência, tipo e titular, gera número de 6 dígitos e começa com saldo zero")
    void abreContaComTodosOsDados() {
        Cliente maria = new Cliente("Maria Silva", "52998224725", "maria@email.com", null);
        when(clienteService.buscarPorId(1L)).thenReturn(maria);
        when(repository.existsByNumeroConta(anyString())).thenReturn(false);
        when(repository.save(any(Conta.class))).thenAnswer(inv -> inv.getArgument(0));

        Conta conta = service.criar(new ContaRequestDTO(1L, "0001", TipoConta.POUPANCA));

        assertThat(conta.getAgencia()).isEqualTo("0001");
        assertThat(conta.getTipoConta()).isEqualTo(TipoConta.POUPANCA);
        assertThat(conta.getCliente()).isSameAs(maria);
        assertThat(conta.getNumeroConta()).matches("\\d{6}");
        assertThat(conta.getSaldo()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    @DisplayName("Sorteia outro número quando o primeiro já existe")
    void naoRepeteNumeroDeConta() {
        when(clienteService.buscarPorId(1L)).thenReturn(new Cliente());
        when(repository.existsByNumeroConta(anyString())).thenReturn(true, false);
        when(repository.save(any(Conta.class))).thenAnswer(inv -> inv.getArgument(0));

        Conta conta = service.criar(new ContaRequestDTO(1L, "0001", TipoConta.CORRENTE));

        assertThat(conta.getNumeroConta()).matches("\\d{6}");
    }
}
