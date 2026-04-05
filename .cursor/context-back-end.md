# Platform Context — Multi-Tenant Event-Driven System (Backend)

## Overview

This project is a **multi-tenant, event-driven platform** designed to be **domain-agnostic**, allowing multiple business domains (CRM, Banking, Analytics, Engagement) to plug into a shared core infrastructure.

The system focuses on:

* Event ingestion and processing
* User segmentation
* Rules evaluation
* Smart notifications (toast, banner, push)
* Analytics and metrics

---

## Core Principles

* Multi-tenancy by design
* Event-driven architecture
* Domain-agnostic core
* Asynchronous processing
* Modular monolith evolving to microservices

---

## High-Level Architecture

API consumers (integrations, partner systems, and client applications) reach the platform through an **API Gateway**.

All actions that matter for the platform generate events, which are sent to **Kafka** and processed asynchronously.

The system evaluates rules, builds segments, and triggers smart notifications (channels and payloads are defined by the backend; consumer UIs are out of scope for this document).

---

## Core Platform Components

### 1. Identity & Tenant

* Authentication via JWT
* JWT must include:

  * user_id
  * tenant_id
  * roles

### 2. Event Platform

* Event Ingestion API (`/events`)
* Kafka as event bus
* Event Processor (consumers)

### 3. Processing Layer

* Stores events (Event Store)
* Updates analytics
* Feeds segmentation

### 4. Segmentation Engine

* Groups users based on behavior
* Examples:

  * high_value_users
  * inactive_users

### 5. Rules Engine

* Evaluates dynamic conditions
* Example:

  * amount > 1000
  * last_login < 7 days

### 6. Smart Notification Engine

* Decides how to notify users:

  * toast (in-app)
  * banner (in-app)
  * push (external)

### 7. Engagement Services

* Banner Service (CMS-driven)
* Push Notification Service

### 8. Analytics

* Aggregated data for dashboards
* No heavy queries on raw events

---

## Event Model (Core Contract)

All events must follow this structure:

```json
{
  "event_type": "string",
  "tenant_id": "string",
  "user_id": "string",
  "source": "string",
  "payload": {},
  "timestamp": "ISO"
}
```

### Rules

* Events are immutable
* Events must include tenant_id
* Events must be generic (not domain-specific)

---

## Multi-Tenancy Rules

* Every entity MUST include tenant_id
* Every query MUST filter by tenant_id
* Every request MUST have tenant context
* Kafka messages MUST include tenant_id

### Security

* Never allow cross-tenant data access
* Always validate tenant from JWT

---

## RBAC (Role-Based Access Control)

* Roles are scoped per tenant
* A user can have different roles in different tenants

### Model

User
Tenant
Role
UserTenantRole (join table)

---

## Backend Architecture (Spring Boot)

* Modular Monolith

### Modules

* auth
* tenant
* user
* role
* event
* processing
* rules
* notification
* segment

### Rules

* Controllers must be thin
* Business logic must be in services
* Use DTOs (never expose entities)
* Always validate tenant context

---

## Kafka (Event Streaming)

### Topics

* events.raw
* events.processed

### Rules

* Use tenant_id as message key
* Consumers must be idempotent
* Implement retry and DLQ

---

## Smart Notifications

### Types

* Toast (temporary)
* Banner (persistent)
* Push (external)

### Decision Flow

Event → Processing → Segment → Rules → Notification

---

## Backend Infrastructure

This section applies **only** to the backend runtime and its supporting services. Frontend packaging and containers are documented separately (see `context-front-end.md` if applicable).

### Runtime & data

* **Spring Boot** application (JVM)
* **PostgreSQL** as primary relational store (entities, RBAC, configuration as modeled in the backend)
* **Apache Kafka** (or compatible broker) for the event bus
* **Object storage** (optional) for large payloads or exports, if introduced later

### Docker (backend only)

* **Application image**: single Dockerfile building and running the Spring Boot service
* **Compose (local dev)**: orchestrate **backend** + **PostgreSQL** + **Kafka** (and broker dependencies such as ZooKeeper or KRaft, depending on the chosen Kafka distribution)
* Do **not** include frontend frameworks or Node-based images in the backend compose profile; keep frontend concerns isolated

### Networking & exposure

* Backend listens on the configured HTTP port (e.g. behind the API Gateway in non-local environments)
* Database and Kafka must not be exposed publicly; only internal networks or localhost for development

### Configuration

* Secrets (DB passwords, JWT signing keys, Kafka credentials) via environment variables or a secrets manager — never committed to the repository
* Per-environment `application-*.properties` or equivalent, without embedding production secrets

### CI/CD (backend)

* **GitHub Actions** (or equivalent): build and test the Maven/Gradle project, run static checks, publish the **backend** container image
* Deploy artifacts target the backend service (Kubernetes, ECS, VM, etc.); pipeline steps for a separate frontend repo or app belong to the frontend context

### Production-style deployment (optional)

* **Kubernetes**: deploy backend Deployments/Services, database and Kafka often as managed services rather than in-cluster unless operations standardize on self-hosted brokers

---

## Evolution Plan

1. Modular monolith
2. Extract microservices
3. Add observability (Prometheus, Grafana)
4. Add advanced rules engine
5. Add recommendation system

---

## Key Design Philosophy

This is NOT just an application.

This is a **platform for decision-making based on events**.

The system reacts to events, not requests.

---

## Instructions for AI (Cursor)

When generating code:

* Always respect multi-tenancy
* Always include tenant_id
* Never create logic without event emission
* Follow modular architecture
* Avoid coupling business logic to core platform
* Prefer generic naming over domain-specific naming

---
