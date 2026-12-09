package com.example.elas4bank.repository;

import com.example.elas4bank.model.Conta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContaRepository extends JpaRepository<Conta, Long> {
    Optional<Conta> findByNumeroConta(String numero);
    List<Conta> findByClienteId(Long clienteId);
    boolean existsByNumeroConta(String numero);
}