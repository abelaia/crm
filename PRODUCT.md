# Наряд

Рабочее место для мастерских и сервисного бизнеса: клиенты, заказы, касса и сметы.

## Users

- Primary: owner-operator (solo or small team) who sells and delivers the work themselves.
- Situation: desk, phone, or workshop — checking what is open, who waits, what was earned.
- Job: keep clients, active jobs, estimates, and income clear without Excel chaos.
- Future: multi-user teams with roles.

## Purpose

Make daily operations legible: who the client is, what the job is, where money stands.

## Positioning

Not a sales-only CRM and not a full ERP. A calm job ledger with CRM bones — closer to a well-kept order book (**наряд**) than to a marketing suite.

## Capabilities (v1)

- Clients with history and detail cards
- Jobs/orders with kanban statuses, create/edit, payments linked to jobs
- Money ledger: income/expense, balance
- Global search across clients and jobs
- Estimate calculator → create order
- Local persistence (localStorage) until Postgres — см. [SECURITY.md](./SECURITY.md)
- Marketing landing for acquisition

## Platform

web

## Stack

- Nuxt 4 + Vue 3 + TypeScript + Pinia
- PostgreSQL + Drizzle (next)
- Docker Compose on VPS (Caddy + app + postgres)

## Voice

Plain Russian, sentence case, action-named controls. No hype.

## Brand

- Name: **Наряд**
- Palette: clear emerald `#1F9D63`, mint grounds, warm sand secondary
