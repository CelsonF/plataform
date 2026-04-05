package com.coreflux.plataform.auth.dto;

import java.util.UUID;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AuthRequest(
		@NotBlank @Email String email,
		@NotBlank String password,
		@NotNull UUID tenantId) {
}
