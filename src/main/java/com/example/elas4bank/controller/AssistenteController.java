package com.example.elas4bank.controller;

import com.example.elas4bank.dto.PerguntaDTO;
import com.example.elas4bank.dto.RespostaDTO;
import com.example.elas4bank.service.AssistenteService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

    /** Só encaminha: recebe o JSON, chama o service, devolve o JSON. */
    @RestController
    @RequestMapping("/assistente")
    public class AssistenteController {

        private final AssistenteService assistente;

        public AssistenteController(AssistenteService assistente) {
            this.assistente = assistente;
        }

        @PostMapping
        public RespostaDTO perguntar(@RequestBody PerguntaDTO pergunta) {
            //Operador ternário: se conversa veio nula, usa "padrao". Senão, usa o que veio.
            String conversa = pergunta.conversa() != null ? pergunta.conversa() : "padrao";
            return new RespostaDTO(assistente.perguntar(conversa, pergunta.texto()));
        }
    }


