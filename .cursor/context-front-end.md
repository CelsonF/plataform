# Frontend Context — Platform UI (Isolated)

This document describes the **client-side** layer of the platform. It is intentionally separate from `.cursor/context-back-end.md`, which covers **backend** architecture, APIs, events, and backend-only Docker/infrastructure.

For API contracts, multi-tenancy rules on the server, and Kafka/event processing, refer to the backend context.

---

## Role of the Frontend

* Presents dashboards and operational views for tenants and users authorized by the backend
* Consumes **HTTP APIs** exposed by the backend (and optionally WebSockets if added later)
* Renders **smart notifications** (e.g. toast, banner) based on payloads and channels delivered by the backend — the frontend does not own business rules for segmentation or rules evaluation

---

## Stack (Reference)

* **Next.js** (or aligned framework chosen by the team)
* API-driven data fetching
* Design system / component library as adopted by the project

---

## Architecture

* Dashboard-oriented UI where product requirements demand it
* **API-driven**: all authoritative state comes from backend APIs
* Smart notification **rendering** (toast, banner) driven by API responses or push channels the backend defines

### Rules

* **No business logic in the UI** that duplicates server rules (validation for UX is fine; source of truth remains the API)
* Prefer **reusable components** and clear layout patterns
* Fetch data via **services** or **hooks** that encapsulate API paths, headers (e.g. auth), and error handling
* Respect **tenant context** on every request (e.g. headers or path as defined by the backend contract)

---

## Relationship to the Backend

* Authentication is expected to use tokens issued or validated by the **backend** (e.g. JWT); the frontend stores and sends them only as agreed (never log tokens)
* **tenant_id** and **roles** are enforced on the server; the UI reflects permissions but must not be the only enforcement layer
* Event ingestion and Kafka are **backend** concerns; the frontend may trigger actions that result in events only through public APIs

---

## Frontend Infrastructure (Separate)

* **Docker** or deployment definitions for the **Node/Next.js** (or chosen) build and runtime live with the frontend project — not mixed with backend `Dockerfile` / compose for Spring Boot
* CI/CD pipelines for lint, test, and static export or SSR deploy are **frontend** pipelines unless a monorepo explicitly shares tooling

---

## Instructions for AI (Cursor)

When generating frontend code:

* Do not embed secrets; use environment variables for public config (e.g. API base URL)
* Keep components presentational where possible; put API access in dedicated modules
* Align with the backend’s DTOs and error shapes rather than inventing parallel domain models

---
