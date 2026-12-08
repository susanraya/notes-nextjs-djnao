<!-- sdlc:auto:start adr -->
# ADR-0001: Use Next.js 15 for Frontend

Status: Accepted  
Date: 2026-12-08

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- Next.js 15
- Remix
- Vite + React

## Decision Outcome

Chosen option: Next.js 15, because The approved frontend. Exported as static files, it hosts the whole app: notes list, editor, live search, and responsive layout, all running in the browser against IndexedDB with no server dependency.

## Consequences

Used as a static SPA-style export rather than for SSR/API routes, since there is no server data; that is exactly what this single-user, offline-capable app needs.
<!-- sdlc:auto:end adr -->