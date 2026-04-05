# Plano do projeto — Plataform

Este documento resume **o que já foi implementado** e propõe **próximos passos** alinhados à visão de plataforma multi-tenant e orientada a eventos (ver `.cursor/context-back-end.md`).

---

## 1. Visão alvo (referência)

- Plataforma **multi-tenant**, **orientada a eventos**, núcleo **agnóstico de domínio**.
- JWT com `user_id`, `tenant_id`, `roles`; regras de isolamento por tenant.
- Evolução: monólito modular → microserviços; **Kafka** para eventos; camadas de processamento, segmentação, regras, notificações e analytics.

**Ainda fora do escopo do código atual:** ingestão `/events`, Kafka, motor de regras/segmentos, notificações persistentes, analytics agregado, CI/CD completo, observabilidade.

---

## 2. Implementação realizada até agora (detalhada)

### 2.1 Back-end (Spring Boot 4, Java 25)

| Área | Detalhe |
|------|---------|
| **Base** | `PlataformApplication`, Maven (`pom.xml`), Lombok 1.18.44 (compatível com JDK 25). |
| **Persistência** | Spring Data JPA, PostgreSQL em runtime, H2 apenas em testes. |
| **Configuração** | `application.properties`: Tomcat `server.port` (env `SERVER_PORT`), datasource **localhost:5433** (Postgres do Docker no host), `ddl-auto=update`, segredo JWT e expiração. |
| **Perfis** | `application-dev.properties`: `app.seed-demo-users=true`. `application-test.properties` + perfil `test`: H2 em memória para testes. |
| **Domínio / RBAC** | Entidades: `TenantEntity`, `UserEntity`, `RoleEntity`, `UserTenantRole` (usuário × tenant × papel). Repositórios JPA: `TenantRepository`, `UserRepository`, `RoleRepository` (`findByName`), `UserTenantRoleRepository` (`findByUser_IdAndTenant_Id`). |
| **Autenticação** | Pacote `auth`: `AuthController` (`POST /auth/login`), `AuthService` (email + BCrypt + vínculo tenant + roles), DTOs `AuthRequest` (email, password, tenantId) e `AuthResponse` (token). |
| **JWT** | `JwtService`: claims `user_id`, `tenant_id`, `roles`; assinatura HS256; chave derivada por SHA-256 de `security.token.secret`; expiração configurável. |
| **Segurança HTTP** | `SecurityConfig`: `PasswordEncoder` BCrypt; **CSRF desligado**; `authorizeHttpRequests` → **permitAll** (nenhuma rota exige JWT ainda); **CORS** para `http://localhost:3000` (front local). |
| **API docs** | springdoc OpenAPI 3 (`springdoc-openapi-starter-webmvc-ui` 3.0.2), `SwaggerConfig` (OpenAPI + esquema Bearer JWT nomeado `bearer-jwt`), rotas `/v3/api-docs` e `/swagger-ui.html`. |
| **Dados demo** | `DevDataLoader` (`ApplicationRunner`), ativo se `app.seed-demo-users=true` (habilitado no perfil **dev**): roles `ADMIN`, `USER`, `FEATURE`; dois tenants; dois usuários com vínculos; log com emails/senhas e **tenant IDs**; idempotente se `admin@demo-acme.local` já existir. |
| **Testes** | `PlataformApplicationTests` no pacote `com.coreflux.plataform`, `@ActiveProfiles("test")`. |

### 2.2 Infraestrutura e ferramentas

| Item | Detalhe |
|------|---------|
| **Docker** | `Dockerfile` multi-stage (JDK 25 build, JRE run). |
| **Compose** | `docker-compose.yml`: serviço **postgres** (16-alpine, porta host **5433**→5432, volume, healthcheck); serviço **app** (build da API, env de datasource e JWT, depende do Postgres saudável). |
| **Cursor / VS Code** | `.vscode/launch.json`: **PlataformApplication (dev)** com `-Dspring.profiles.active=dev`. `.gitignore` permite versionar só o `launch.json`. |
| **Documentação de uso** | `README.md`: ordem Docker → back-end → front, URLs, conflito de porta 8080, usuários demo. |

### 2.3 Front-end (`frontend/` — Next.js 15, App Router, Tailwind)

| Item | Detalhe |
|------|---------|
| **Config** | `NEXT_PUBLIC_API_URL` via `env.example` → copiar para `.env.local` (padrão `http://localhost:8080`). |
| **Auth no browser** | `AuthProvider` + `useAuth`: login via `POST /auth/login`, token em `localStorage` (`plataform_token`), decodificação do payload JWT para exibição (`user_id`, `tenant_id`, `roles`). |
| **Páginas** | `/` (home), `/login` (email, senha, tenant UUID), `/dashboard` (área logada; redireciona se não autenticado). |
| **UI** | `Navbar` (Início, Área logada, Entrar, Sair), layout com `Providers`. |
| **API client** | `src/lib/api.ts`, `config.ts`, `jwt.ts`. |

### 2.4 O que ainda não está feito (lacunas conscientes)

- **Spring Security** não valida JWT em rotas protegidas (todas públicas); não há filtro `OncePerRequestFilter` nem `SecurityContext` populado pelo token.
- **Não há** endpoint de exemplo protegido (ex.: `GET /me`).
- **Multi-tenancy em consultas:** entidades ainda não carregam `tenant_id` em todas as tabelas conforme o documento de contexto; queries globais sem filtro obrigatório por tenant.
- **Kafka, eventos, processamento, regras, segmentos, notificações:** não implementados.
- **Front:** não envia `Authorization` em chamadas autenticadas (só armazena token para tela logada).
- **Produção:** Swagger/API docs expostos; segredo JWT e senhas apenas em dev; usuário gerado pelo Spring Security in-memory ainda aparece em log (config default).

---

## 3. Próximos passos sugeridos (ordem lógica)

### Fase A — Segurança e identidade (curto prazo)

1. **Filtro JWT** (validar assinatura e expiração; popular `Authentication` com `user_id`, `tenant_id`, `roles`).
2. **Regras HTTP:** público `POST /auth/login`, Swagger e recursos estáticos necessários; demais rotas **authenticated**.
3. **Endpoint `GET /me` ou `/api/v1/me`:** retorno a partir do token (DTO), para o front validar sessão.
4. **Front:** interceptor ou helper para anexar `Authorization: Bearer` em requisições futuras; opcional refresh/relogin.
5. **Desligar** ou substituir o `UserDetailsService` automático em dev para não gerar senha aleatória em log.

### Fase B — Modelo e dados

6. Revisar **schema** com `tenant_id` onde o contexto exige; **filtros** ou **Hibernate filters** / resolvers de tenant em repositórios.
7. **Registro / convites** ou painel admin mínimo (fora só seed) — opcional conforme produto.

### Fase C — Plataforma de eventos (médio prazo)

8. Contrato de evento (JSON) e **`POST /events`** (ingestão).
9. **Kafka** local (compose): tópicos `events.raw` / `events.processed`, produtor no back-end, consumer idempotente (esqueleto).
10. **Event store** (tabela ou serviço) e **processamento** assíncrono (stub).

### Fase D — Produto e operações

11. **Testes** de integração (Testcontainers Postgres, testes de login e JWT).
12. **CI** (build Maven + `npm run build`), imagens Docker versionadas.
13. **Observabilidade** (logs estruturados, métricas, tracing) conforme evolução.
14. **Front:** rotas e componentes alinhados a domínios (dashboards, notificações) quando as APIs existirem.

---

## 4. Como usar este plano

- Atualize a **seção 2** quando novas partes forem entregues.
- Marque na **seção 3** itens concluídos ou recortados.
- Mantenha referência cruzada com **`README.md`** (como rodar) e **`.cursor/context-back-end.md`** (princípios arquiteturais).

---

*Última atualização: alinhado ao estado do repositório na data de criação deste arquivo.*
