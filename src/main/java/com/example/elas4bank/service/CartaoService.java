package com.example.elas4bank.service;

import com.example.elas4bank.dto.CartaoRequestDTO;
import com.example.elas4bank.exception.RegraNegocioException;
import com.example.elas4bank.model.Cartao;
import com.example.elas4bank.model.Conta;
import com.example.elas4bank.model.TipoCartao;
import com.example.elas4bank.repository.CartaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class CartaoService {

    private final CartaoRepository cartaoRepository;
    private final ContaService contaService;

    public CartaoService(CartaoRepository cartaoRepository, ContaService contaService) {
        this.cartaoRepository = cartaoRepository;
        this.contaService = contaService;
    }

    @Transactional
    public Cartao emitir(CartaoRequestDTO dto) {
        Conta conta = contaService.buscarPorNumero(dto.numeroConta());

        Cartao cartao = new Cartao();
        cartao.setConta(conta);
        cartao.setTipoCartao(dto.tipoCartao());
        cartao.setNomeTitular(conta.getCliente().getNome().toUpperCase());
        cartao.setNumeroCartao(gerarNumeroCartaoUnico());
        cartao.setCvv(String.format("%03d", ThreadLocalRandom.current().nextInt(100, 1000)));
        cartao.setValidade(LocalDate.now().plusYears(5));

        if (dto.tipoCartao() == TipoCartao.DEBITO) {
            cartao.setLimite(BigDecimal.ZERO);
        } else {
            cartao.setLimite(dto.limite());
        }

        return cartaoRepository.save(cartao);
    }

    public List<Cartao> listarTodos() {
        return cartaoRepository.findAll();
    }

    public List<Cartao> listarPorConta(String numeroConta) {
        return cartaoRepository.findByContaNumeroConta(numeroConta);
    }

    @Transactional
    public Cartao alternarBloqueio(Long id, boolean bloquear) {
        Cartao cartao = cartaoRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Cartão não encontrado."));
        cartao.setBloqueado(bloquear);
        return cartaoRepository.save(cartao);
    }

    private String gerarNumeroCartaoUnico() {
        String numero = "";
        while (numero.isEmpty() || cartaoRepository.existsByNumeroCartao(numero)) {
            long bloco1 = 4532L; // Prefixo fictício Visa/Elas4Bank
            long bloco2 = ThreadLocalRandom.current().nextLong(1000, 10000);
            long bloco3 = ThreadLocalRandom.current().nextLong(1000, 10000);
            long bloco4 = ThreadLocalRandom.current().nextLong(1000, 10000);
            numero = String.format("%04d %04d %04d %04d", bloco1, bloco2, bloco3, bloco4);
        }
        return numero;
    }
}