package com.coreflux.plataform.modules.user.entity;

import com.coreflux.plataform.modules.role.RoleEntity;
import com.coreflux.plataform.modules.tenant.TenantEntity;
import com.coreflux.plataform.modules.user.UserEntity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.util.UUID;

import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "user_tenant_roles")
@Getter
@Setter
public class UserTenantRole  {
    
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne
    private UserEntity user;

    @ManyToOne
    private TenantEntity tenant;

    @ManyToOne
    private RoleEntity role;
}
