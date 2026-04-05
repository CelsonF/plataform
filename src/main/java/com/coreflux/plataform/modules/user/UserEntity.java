package com.coreflux.plataform.modules.user;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
public class UserEntity {
    
    @Id
    @GeneratedValue
    
    private UUID id;

    private String email;

    private String password;
    
}
