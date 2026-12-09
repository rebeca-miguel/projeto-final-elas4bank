package com.example.elas4bank;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/** Garante que a aplicação inteira sobe (beans, banco H2 e configurações). Usa src/test/resources/application.properties. */
@SpringBootTest
@DisplayName("Aplicação Elas4Bank")
class Elas4bankApplicationTests {

	@Test
	@DisplayName("O contexto do Spring carrega sem erros")
	void contextLoads() {
	}

}
