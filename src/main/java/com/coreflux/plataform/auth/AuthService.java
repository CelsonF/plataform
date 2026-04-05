package com.coreflux.plataform.auth;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.coreflux.plataform.auth.dto.AuthRequest;
import com.coreflux.plataform.auth.dto.AuthResponse;
import com.coreflux.plataform.modules.user.UserEntity;
import com.coreflux.plataform.modules.user.entity.UserTenantRole;
import com.coreflux.plataform.modules.user.repository.UserRepository;
import com.coreflux.plataform.modules.user.repository.UserTenantRoleRepository;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final UserTenantRoleRepository userTenantRoleRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;

	public AuthService(
			UserRepository userRepository,
			UserTenantRoleRepository userTenantRoleRepository,
			PasswordEncoder passwordEncoder,
			JwtService jwtService) {
		this.userRepository = userRepository;
		this.userTenantRoleRepository = userTenantRoleRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
	}

	public AuthResponse login(AuthRequest request) {
		UserEntity user = userRepository
				.findByEmail(request.email())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
		if (!passwordEncoder.matches(request.password(), user.getPassword())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
		}
		List<UserTenantRole> links =
				userTenantRoleRepository.findByUser_IdAndTenant_Id(user.getId(), request.tenantId());
		if (links.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No access for this tenant");
		}
		List<String> roles = links.stream()
				.map(utr -> utr.getRole().getName())
				.distinct()
				.toList();
		String token = jwtService.generateToken(user.getId(), request.tenantId(), roles);
		return new AuthResponse(token);
	}
}
