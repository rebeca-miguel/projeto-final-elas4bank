package com.example.elas4bank.controller;

import com.example.elas4bank.dto.CartaoRequestDTO;
import com.example.elas4bank.dto.CartaoResponseDTO;
import com.example.elas4bank.service.CartaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cartoes")
public class CartaoController {

    private final CartaoService cartaoService;

    public CartaoController(CartaoService cartaoService) {
        this.cartaoService = cartaoService;
    }

    @PostMapping
    public ResponseEntity<CartaoResponseDTO> emitir(@Valid @RequestBody CartaoRequestDTO dto) {
        var cartao = cartaoService.emitir(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(CartaoResponseDTO.fromEntity(cartao));
    }

    @GetMapping
    public List<CartaoResponseDTO> listarTodos() {
        return cartaoService.listarTodos().stream()
                .map(CartaoResponseDTO::fromEntity)
                .toList();
    }

    @GetMapping("/conta/{numeroConta}")
    public List<CartaoResponseDTO> listarPorConta(@PathVariable String numeroConta) {
        return cartaoService.listarPorConta(numeroConta).stream()
                .map(CartaoResponseDTO::fromEntity)
                .toList();
    }

    @PatchMapping("/{id}/bloquear")
    public CartaoResponseDTO bloquear(@PathVariable Long id) {
        return CartaoResponseDTO.fromEntity(cartaoService.alternarBloqueio(id, true));
    }

    @PatchMapping("/{id}/desbloquear")
    public CartaoResponseDTO desbloquear(@PathVariable Long id) {
        return CartaoResponseDTO.fromEntity(cartaoService.alternarBloqueio(id, false));
    }
}