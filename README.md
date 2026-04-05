# Plataform

Monorepo com **API Spring Boot**, **PostgreSQL** (Docker) e **front-end Next.js** na pasta `frontend/`.

---

## O que você precisa

- **Java 25** e **Maven** (ou use o `./mvnw` do projeto)
- **Node.js** (LTS) e **npm**
- **Docker** e **Docker Compose** (para o banco; opcionalmente a API em container)

---

## Ordem recomendada para desenvolver (IDE + Postgres no Docker)

Siga nesta ordem: **1 → 2 → 3**.

### 1. Subir o PostgreSQL com Docker

Na raiz do projeto:

```bash
docker compose up -d postgres
```

Isso sobe só o banco. A porta **5433** no seu computador aponta para o Postgres do container (a porta **5432** costuma estar ocupada pelo Postgres do sistema).

Confira se está no ar:

```bash
docker ps --filter name=plataform-postgres
```

**Parar o banco** (quando quiser):

```bash
docker compose down
```

(Dados do volume `postgres_data` continuam até você apagar o volume.)

---

### 2. Subir o back-end (Spring Boot)

O `application.properties` já usa:

- `jdbc:postgresql://localhost:5433/plataform`
- usuário `postgres` / senha `123456` (iguais ao `docker-compose`)

**Perfil `dev`:** liga o carregamento de **usuários demo** (tenant, roles, login de teste). Use sempre que for desenvolver.

**Opção A — terminal:**

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

**Opção B — Cursor / VS Code:** use a configuração **“PlataformApplication (dev)”** em Run and Debug (arquivo `.vscode/launch.json`).

A API fica em **http://localhost:8080**.

- **Swagger UI:** http://localhost:8080/swagger-ui.html  
- **Login da API:** `POST /auth/login`

**Importante:** se a porta **8080** estiver em uso (por exemplo pelo container `plataform-app` do Compose), pare esse container ou suba o Spring em outra porta:

```bash
SERVER_PORT=8081 ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

---

### 3. Subir o front-end (Next.js)

```bash
cd frontend
npm install
cp env.example .env.local
npm run dev
```

(O `env.example` define `NEXT_PUBLIC_API_URL=http://localhost:8080`; ajuste no `.env.local` se a API estiver em outra URL/porta.)

Abra **http://localhost:3000**.

- **Login:** http://localhost:3000/login  
- **Área logada:** http://localhost:3000/dashboard  

O front chama a API no endereço configurado em `NEXT_PUBLIC_API_URL` (CORS liberado para `http://localhost:3000` no back-end).

---

## Usuários demo (perfil `dev`)

Na **primeira** execução com `dev`, o back-end cria dados de exemplo. Os **tenant IDs** (UUID) aparecem no **log da API** no bloco `=== Demo users ===`.

| Perfil | E-mail | Senha | Observação |
|--------|--------|--------|------------|
| ADMIN | `admin@demo-acme.local` | `Admin123!` | Um tenant (“Cliente Admin”) |
| USER + FEATURE | `user@demo-beta.local` | `User123!` | Outro tenant (“Cliente Features”), papéis USER e FEATURE |

No login do front, use o **Tenant ID** do tenant correspondente ao usuário (copie do log ou consulte no Postgres: `SELECT id, name FROM tenants;`).

---

## Subir tudo com Docker Compose (banco + API em container)

Para rodar **Postgres e a aplicação** já em containers:

```bash
docker compose up --build
```

- API: http://localhost:8080  
- Postgres: apenas na rede interna do Compose; da máquina, para desenvolvimento costuma-se usar só o serviço `postgres` como na seção 1.

**Não rode** ao mesmo tempo o **Spring na IDE na 8080** e o container **`app`** — as duas disputam a mesma porta.

---

## Resumo rápido (desenvolvimento local)

| Passo | Comando / ação |
|-------|----------------|
| 1 | `docker compose up -d postgres` |
| 2 | `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` |
| 3 | `cd frontend && npm install && cp env.example .env.local && npm run dev` |
| Abrir | API: http://localhost:8080 · Front: http://localhost:3000 |

---

## Testes do back-end

```bash
./mvnw test
```

(Usa perfil `test` com banco em memória H2, sem depender do Docker.)
