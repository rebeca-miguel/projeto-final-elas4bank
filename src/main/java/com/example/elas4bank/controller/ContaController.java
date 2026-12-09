package com.example.elas4bank.controller;

import com.example.elas4bank.dto.ContaRequestDTO;
import com.example.elas4bank.dto.ContaResponseDTO;
import com.example.elas4bank.model.Conta;
import com.example.elas4bank.service.ContaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/contas")
public class ContaController {

    private final ContaService contaService;

    public ContaController(ContaService contaService){
        this.contaService = contaService;
    }

    @PostMapping
    public ResponseEntity<Conta> criar(@Valid @RequestBody ContaRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contaService.criar(dto));
    }

    @GetMapping("/{id}")
    public Conta buscarPorId(@PathVariable Long id){
        return contaService.buscarPorId(id);
    }

    @GetMapping
    public ResponseEntity<List<ContaResponseDTO>> listar() {
        List<ContaResponseDTO> contas = contaService.listar()
                .stream()
                .map(ContaResponseDTO::fromEntity)
                .toList();
        return ResponseEntity.ok(contas);
    }
}
