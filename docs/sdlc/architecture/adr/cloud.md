<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-08

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- None (approved stack)

## Decision Outcome

Chosen option: AWS, because The approved cloud. S3 + CloudFront serve the static frontend cheaply and globally for a single-user free app, with App Runner and RDS covering the provisioned backend baseline.

## Consequences

Pay-for-what-you-use keeps a free app near zero cost; the backend/database nodes add minor fixed cost for baseline compliance.
<!-- sdlc:auto:end adr -->