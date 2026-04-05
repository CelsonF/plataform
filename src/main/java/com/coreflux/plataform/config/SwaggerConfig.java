package com.coreflux.plataform.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;

@Configuration
public class SwaggerConfig {

	public static final String JWT_SCHEME_NAME = "bearer-jwt";

	@Bean
	public OpenAPI customOpenAPI() {
		return new OpenAPI()
				.info(new Info()
						.title("Plataform API")
						.version("1.0.0")
						.description("Multi-tenant platform API"))
				.components(new Components().addSecuritySchemes(JWT_SCHEME_NAME, bearerJwtScheme()));
	}

	private static SecurityScheme bearerJwtScheme() {
		return new SecurityScheme()
				.name(JWT_SCHEME_NAME)
				.type(SecurityScheme.Type.HTTP)
				.scheme("bearer")
				.bearerFormat("JWT");
	}
}
