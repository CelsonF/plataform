package com.coreflux.plataform.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;
import java.util.List;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

	private final String secret;
	private final long expirationMs;

	public JwtService(
			@Value("${security.token.secret}") String secret,
			@Value("${security.token.expiration-ms:3600000}") long expirationMs) {
		this.secret = secret;
		this.expirationMs = expirationMs;
	}

	/**
	 * Builds a signed JWT with {@code user_id}, {@code tenant_id}, and {@code roles} claims (HS256).
	 */
	public String generateToken(UUID userId, UUID tenantId, List<String> roles) {
		Date now = new Date();
		Date exp = new Date(now.getTime() + expirationMs);
		return Jwts.builder()
				.claim("user_id", userId.toString())
				.claim("tenant_id", tenantId.toString())
				.claim("roles", roles)
				.issuedAt(now)
				.expiration(exp)
				.signWith(signingKey())
				.compact();
	}

	/** HS256 key: SHA-256 digest of {@code security.token.secret} (32 bytes). */
	private SecretKey signingKey() {
		try {
			MessageDigest md = MessageDigest.getInstance("SHA-256");
			byte[] digest = md.digest(secret.getBytes(StandardCharsets.UTF_8));
			return Keys.hmacShaKeyFor(digest);
		} catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException(e);
		}
	}
}
