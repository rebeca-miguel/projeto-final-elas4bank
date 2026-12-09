package com.example.elas4bank.controller;

import com.example.elas4bank.dto.AnaliseFraudeRequestDTO;
import com.example.elas4bank.dto.AnaliseFraudeResponseDTO;
import com.example.elas4bank.service.AntifraudeAIService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/antifraude")
@CrossOrigin(origins = "*")
public class AntifraudeController {

    private final AntifraudeAIService antifraudeAIService;

    public AntifraudeController(AntifraudeAIService antifraudeAIService) {
        this.antifraudeAIService = antifraudeAIService;
    }

    @PostMapping("/analisar")
    public ResponseEntity<AnaliseFraudeResponseDTO> analisarTransacao(@RequestBody @Valid AnaliseFraudeRequestDTO dto) {
        return ResponseEntity.ok(antifraudeAIService.analisarTransacao(dto));
    }
}