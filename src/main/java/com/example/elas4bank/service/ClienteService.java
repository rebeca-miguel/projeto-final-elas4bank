package com.example.elas4bank.service;

import com.example.elas4bank.dto.ClienteRequestDTO;
import com.example.elas4bank.exception.RegraNegocioException;
import com.example.elas4bank.model.Cliente;
import com.example.elas4bank.repository.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

@Service
public class ClienteService {
    private final ClienteRepository clienteRepository;

    public ClienteService (ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }
    @Transactional
    public Cliente cadastrar (ClienteRequestDTO dto) {
        String cpf = dto.cpf().replaceAll("\\D", "");

        if (cpf.length() != 11){
            throw new RegraNegocioException("O CPF deve ter 11 dígitos.");
        }
        if (clienteRepository.existsByCpf(cpf)){
            throw  new RegraNegocioException("Já existe um cliente cadastrado com este CPF.");
        }
        if (clienteRepository.existsByEmail(dto.email())){
            throw new RegraNegocioException("Já existe um cliente cadastrado com este e-mail.");
        }
        int idade = Period.between(dto.dataNascimento(), LocalDate.now()).getYears();

        if (idade < 18) {
            throw new RegraNegocioException("O cliente deve ter pelo menos 18 anos.");
        }

        Cliente cliente = new Cliente();
        cliente.setNome(dto.nome());
        cliente.setCpf(cpf);
        cliente.setEmail(dto.email());
        cliente.setDataNascimento(dto.dataNascimento());
        return clienteRepository.save(cliente);
    }
    public List<Cliente> listar(){
        return clienteRepository.findAll();
    }
    public Cliente buscarPorId(Long id){
        return clienteRepository.findById(id).orElseThrow(() -> new RegraNegocioException("Cliente não encontrado."));
    }
}
