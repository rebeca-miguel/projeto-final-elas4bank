package com.example.elas4bank.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record ClienteRequestDTO(
        @NotBlank(message  = "O nome é obrigatório")
        String nome,

        @NotBlank(message  = "O CPF é obrigatório")
        @Pattern(regexp = "\\d{11}", message = "O CPF deve conter exatamente 11 dígitos numéricos")
        String cpf,

        @NotBlank(message  = "O e-mail é obrigatório")
        @Email(message = "Formato de e-mail inválido")
        String email,

        @NotBlank(message  = "A data de nascimento é obrigatório")
        @Past(message = "A data de nascimento é obrigatória")
        LocalDate dataNascimento






) {}
