package com.example.elas4bank.repository;

import com.example.elas4bank.model.Cartao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CartaoRepository extends JpaRepository<Cartao, Long> {
    boolean existsByNumeroCartao(String numeroCartao);
    List<Cartao> findByContaNumeroConta(String numeroConta);
}