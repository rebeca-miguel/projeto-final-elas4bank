package com.example.elas4bank.repository;

import com.example.elas4bank.model.Transacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface TransacaoRepository extends JpaRepository<Transacao, Long> {
    List<Transacao> findByContaOrigemIdOrContaDestinoIdOrderByDataHoraDesc(Long origemId, Long destinoId);

    long countByContaOrigemIdAndDataHoraAfter(Long contaId, LocalDateTime desde);


    @Query("select coalesce(sum(t.valor), 0) from Transacao t " + "where t.contaOrigem.id = :contaId and t.dataHora >= :desde")
    BigDecimal somaValoresDesde (@Param("contaId") Long contaId, @Param("desde") LocalDateTime desde);
}
