package com.example.elas4bank.service;


import com.example.elas4bank.dto.ContaRequestDTO;
import com.example.elas4bank.exception.RegraNegocioException;
import com.example.elas4bank.model.Cliente;
import com.example.elas4bank.model.Conta;
import com.example.elas4bank.repository.ContaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class ContaService {

    private final ContaRepository contaRepository;
    private final ClienteService clienteService;

    public ContaService(ContaRepository contaRepository, ClienteService clienteService) {
        this.contaRepository = contaRepository;
        this.clienteService = clienteService;
    }

    @Transactional
    public Conta criar(ContaRequestDTO dto) {
        Cliente cliente = clienteService.buscarPorId(dto.clienteId());

        Conta conta = new Conta();
        conta.setCliente(cliente);
        conta.setAgencia(dto.agencia());
        conta.setTipoConta(dto.tipoConta());
        conta.setNumeroConta(gerarNumeroUnico());
        return contaRepository.save(conta);
    }

    public Conta buscarPorId(Long id) {
        return contaRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Conta não encontrada."));
    }

    private String gerarNumeroUnico() {
        String numero = "";

        while (numero.isEmpty() || contaRepository.existsByNumeroConta(numero)) {
            numero = String.format("%06d", ThreadLocalRandom.current().nextInt(1_000_000));
        }

        return numero;
    }

    public List<Conta> listar() {
        return contaRepository.findAll();
    }


    public Conta buscarPorNumero(String numeroConta) {
        return contaRepository.findAll().stream()
                .filter(c -> c.getNumeroConta().equals(numeroConta))
                .findFirst()
                .orElseThrow(() -> new RegraNegocioException("Conta não encontrada."));
    }

}
