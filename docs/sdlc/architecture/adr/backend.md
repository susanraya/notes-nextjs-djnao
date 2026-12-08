<!-- sdlc:auto:start adr -->
# ADR-0002: Use Django 5.1 for Backend

Status: Accepted  
Date: 2026-12-08

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- Django 5.1
- None (approved stack)

## Decision Outcome

Chosen option: Django 5.1, because The approved backend. Provisioned to satisfy the platform baseline and expose a health endpoint only; it stores no note data, keeping notes on-device per NFR-001.

## Consequences

Carries no functional load in this product; kept minimal to avoid cost and attack surface for an app that needs no server.
<!-- sdlc:auto:end adr -->