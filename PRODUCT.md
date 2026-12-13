# Нить

Universal workbench for small service businesses: clients, jobs, money in one place.

## Users

- Primary: owner-operator (solo or small team) who sells and delivers the work themselves.
- Situation: desk, phone, or workshop — checking what is open, who waits, what was earned.
- Job: keep clients, active jobs, estimates, and income clear without Excel chaos.

## Purpose

Make daily operations legible: who the client is, what the job is, where money stands.

## Positioning

Not a sales-only CRM and not a full ERP. A calm job ledger with CRM bones — closer to a well-kept order book than to a marketing suite.

## Capabilities (v1 target)

- Clients with history
- Jobs/orders with statuses (kanban)
- Simple money movement and income view
- Calculations / estimates (later depth)

## Platform

web

## Stack

- Nuxt 4 + Vue 3 + TypeScript + Pinia
- PostgreSQL + Drizzle (next)
- Docker Compose on VPS (Caddy + app + postgres)

Delegated and confirmed in conversation: Nuxt over Next because of existing Nuxt/Vue fluency; Docker/VPS over Vercel for reliability.

## Voice

Plain Russian, sentence case, action-named controls. No hype.

## Assumptions (from brief, labeled)

- First real user scene: auto interior reupholstery workshop, but product stays industry-agnostic.
- Brand name **Нить** is provisional until renamed.
- Auth/roles and real DB wiring land after the visual scaffold.
