package com.coreflux.plataform.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.coreflux.plataform.modules.role.RoleEntity;
import com.coreflux.plataform.modules.role.repository.RoleRepository;
import com.coreflux.plataform.modules.tenant.TenantEntity;
import com.coreflux.plataform.modules.tenant.repository.TenantRepository;
import com.coreflux.plataform.modules.user.UserEntity;
import com.coreflux.plataform.modules.user.entity.UserTenantRole;
import com.coreflux.plataform.modules.user.repository.UserRepository;
import com.coreflux.plataform.modules.user.repository.UserTenantRoleRepository;

@Component
@Order(1)
@ConditionalOnProperty(name = "app.seed-demo-users", havingValue = "true")
public class DevDataLoader implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(DevDataLoader.class);

	private static final String DEMO_MARKER_EMAIL = "admin@demo-acme.local";

	private final TenantRepository tenantRepository;
	private final RoleRepository roleRepository;
	private final UserRepository userRepository;
	private final UserTenantRoleRepository userTenantRoleRepository;
	private final PasswordEncoder passwordEncoder;

	public DevDataLoader(
			TenantRepository tenantRepository,
			RoleRepository roleRepository,
			UserRepository userRepository,
			UserTenantRoleRepository userTenantRoleRepository,
			PasswordEncoder passwordEncoder) {
		this.tenantRepository = tenantRepository;
		this.roleRepository = roleRepository;
		this.userRepository = userRepository;
		this.userTenantRoleRepository = userTenantRoleRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		if (userRepository.findByEmail(DEMO_MARKER_EMAIL).isPresent()) {
			log.info("Dev seed skipped: demo users already exist.");
			return;
		}

		RoleEntity roleAdmin = roleRepository.findByName("ADMIN").orElseGet(() -> roleRepository.save(role("ADMIN")));
		RoleEntity roleUser = roleRepository.findByName("USER").orElseGet(() -> roleRepository.save(role("USER")));
		RoleEntity roleFeature = roleRepository.findByName("FEATURE").orElseGet(() -> roleRepository.save(role("FEATURE")));

		TenantEntity tenantA = tenantRepository.save(tenant("Cliente Admin (tenant A)"));
		TenantEntity tenantB = tenantRepository.save(tenant("Cliente Features (tenant B)"));

		UserEntity admin = user("admin@demo-acme.local", "Admin123!");
		UserEntity featuresUser = user("user@demo-beta.local", "User123!");
		admin = userRepository.save(admin);
		featuresUser = userRepository.save(featuresUser);

		userTenantRoleRepository.save(link(admin, tenantA, roleAdmin));
		userTenantRoleRepository.save(link(featuresUser, tenantB, roleUser));
		userTenantRoleRepository.save(link(featuresUser, tenantB, roleFeature));

		log.info(
				"""
						\n=== Demo users (use no login do front; campo Tenant ID = UUID abaixo) ===
						[ADMIN]  email={}  password=Admin123!  tenantId={}
						[USER+FEATURE]  email={}  password=User123!  tenantId={}
						====================================================================\n""",
				admin.getEmail(),
				tenantA.getId(),
				featuresUser.getEmail(),
				tenantB.getId());
	}

	private static TenantEntity tenant(String name) {
		TenantEntity t = new TenantEntity();
		t.setName(name);
		return t;
	}

	private static RoleEntity role(String name) {
		RoleEntity r = new RoleEntity();
		r.setName(name);
		return r;
	}

	private UserEntity user(String email, String rawPassword) {
		UserEntity u = new UserEntity();
		u.setEmail(email);
		u.setPassword(passwordEncoder.encode(rawPassword));
		return u;
	}

	private static UserTenantRole link(UserEntity user, TenantEntity tenant, RoleEntity role) {
		UserTenantRole utr = new UserTenantRole();
		utr.setUser(user);
		utr.setTenant(tenant);
		utr.setRole(role);
		return utr;
	}
}
