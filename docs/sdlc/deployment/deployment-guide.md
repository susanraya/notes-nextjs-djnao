# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Frontend Static Hosting | AWS S3 + CloudFront | Next.js 15 static export (HTML/JS/CSS) | CDN edge caching; effectively scales to zero cost | dev |
| Provisioned Backend | AWS App Runner | Django 5.1 (gunicorn) | Minimal single instance; health endpoint only | dev |
| Provisioned Database | AWS RDS for PostgreSQL | PostgreSQL 16 | Smallest instance; holds no note data | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://p403dd50053ef.dshared.amplifyapp.local

**Backend URL:** https://403dd50053ef.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_403dd50053ef

**Version:** 2dcef15b3d50

**Commit:** `2dcef15`

**Finished:** 2026-12-08
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Frontend_Static_Hosting["Frontend Static Hosting<br/>AWS S3 + CloudFront"]
  n_Provisioned_Backend["Provisioned Backend<br/>AWS App Runner"]
  n_Provisioned_Database["Provisioned Database<br/>AWS RDS for PostgreSQL"]
  n_Provisioned_Backend -->|"PostgreSQL/TLS"| n_Provisioned_Database
```
<!-- sdlc:auto:end topology -->
