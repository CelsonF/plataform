package com.coreflux.plataform.modules.tenant;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "tenants")
@Getter
@Setter
public class TenantEntity {
    
    @Id
    @GeneratedValue
    private UUID id;

    private String name;
}
