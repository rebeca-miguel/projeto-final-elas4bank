package com.example.elas4bank.controller;

import com.example.elas4bank.dto.TransacaoRequestDTO;
import com.example.elas4bank.dto.TransacaoResponseDTO;
import com.example.elas4bank.model.Transacao;
import com.example.elas4bank.service.TransacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/transacoes")
public class TransacaoController {

    private final TransacaoService transacaoService;

    public TransacaoController(TransacaoService transacaoService){
        this.transacaoService = transacaoService;
    }

    @PostMapping
    public ResponseEntity<TransacaoResponseDTO> processar(@Valid @RequestBody TransacaoRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(transacaoService.processar(dto));
    }

    @GetMapping("/conta/{contaId}")
    public List<Transacao> extrato (@PathVariable Long contaId){
        return transacaoService.extrato(contaId);
    }
}
