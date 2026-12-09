package com.example.elas4bank.service;

import com.example.elas4bank.dto.ClienteRequestDTO;
import com.example.elas4bank.exception.RegraNegocioException;
import com.example.elas4bank.model.Cliente;
import com.example.elas4bank.repository.ClienteRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Regras de negócio do cadastro de cliente (Regras 1 e 2 dos casos de teste). */
@ExtendWith(MockitoExtension.class)
@DisplayName("ClienteService – cadastro")
class ClienteServiceTest {

    @Mock
    private ClienteRepository repository;

    @InjectMocks
    private ClienteService service;

    private ClienteRequestDTO dto(String cpf, LocalDate nascimento) {
        return new ClienteRequestDTO("Maria Silva", cpf, "maria@email.com", nascimento);
    }

    @Test
    @DisplayName("CT-10: aceita quem faz 18 anos hoje e grava a data de nascimento")
    void aceitaQuemFaz18AnosHoje() {
        LocalDate nascimento = LocalDate.now().minusYears(18);
        when(repository.save(any(Cliente.class))).thenAnswer(inv -> inv.getArgument(0));

        Cliente salvo = service.cadastrar(dto("52998224725", nascimento));

        assertThat(salvo.getDataNascimento()).isEqualTo(nascimento);
        assertThat(salvo.getCpf()).isEqualTo("52998224725");
    }

    @Test
    @DisplayName("CT-09: recusa quem tem 17 anos e 364 dias")
    void recusaMenorDeIdade() {
        LocalDate nascimento = LocalDate.now().minusYears(18).plusDays(1);

        assertThatThrownBy(() -> service.cadastrar(dto("52998224725", nascimento)))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("O cliente deve ter pelo menos 18 anos.");
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("CT-02: recusa CPF já cadastrado")
    void recusaCpfDuplicado() {
        when(repository.existsByCpf("52998224725")).thenReturn(true);

        assertThatThrownBy(() -> service.cadastrar(dto("52998224725", LocalDate.of(1995, 5, 10))))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessage("Já existe um cliente cadastrado com este CPF.");
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Recusa e-mail já cadastrado")
    void recusaEmailDuplicado() {
        when(repository.existsByEmail("maria@email.com")).thenReturn(true);

        assertThatThrownBy(() -> service.cadastrar(dto("52998224725", LocalDate.of(1995, 5, 10))))
                .hasMessage("Já existe um cliente cadastrado com este e-mail.");
    }

    @Test
    @DisplayName("Grava o CPF só com números")
    void gravaCpfSemPontuacao() {
        when(repository.save(any(Cliente.class))).thenAnswer(inv -> inv.getArgument(0));
        ArgumentCaptor<Cliente> captor = ArgumentCaptor.forClass(Cliente.class);

        service.cadastrar(dto("529.982.247-25", LocalDate.of(1995, 5, 10)));

        verify(repository).save(captor.capture());
        assertThat(captor.getValue().getCpf()).isEqualTo("52998224725");
    }
}
