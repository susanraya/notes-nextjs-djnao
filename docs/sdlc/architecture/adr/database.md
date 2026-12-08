<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-08

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- None (approved stack)

## Decision Outcome

Chosen option: PostgreSQL 16, because The approved database, provisioned to satisfy the platform. Notes live in the browser's IndexedDB, so no application tables are created here.

## Consequences

Unused for note storage by design; provisioned at the smallest size to keep cost near zero.
<!-- sdlc:auto:end adr -->