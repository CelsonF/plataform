package com.coreflux.plataform.modules.user.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.coreflux.plataform.modules.user.entity.UserTenantRole;

public interface UserTenantRoleRepository extends JpaRepository<UserTenantRole, UUID> {

    List<UserTenantRole> findByUser_IdAndTenant_Id(UUID userId, UUID tenantId);
    
}
