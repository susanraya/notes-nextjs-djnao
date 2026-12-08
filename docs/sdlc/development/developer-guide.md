# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `6322d58` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This repository holds two separately generated applications for a simple local notes app (text list + search, no login): a Next.js 15 frontend exported as a static site, and a Django REST Framework backend. The frontend contains every approved screen but currently runs entirely on seeded sample data via a generated API client (openapi-fetch); the backend was generated before any architecture was approved, so it only exposes a `/health` liveness check and ships no models, serializers, or API routes yet.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for Next.js 15 / npm scripts)
- Python 3.12 (matches backend/Dockerfile base image)
- pip
- Docker and Docker Compose (optional, for the PostgreSQL 16 service in docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. Backend: cd backend && pip install -r requirements.txt
3. Backend: python manage.py migrate --run-syncdb (creates tables from current models; there are none yet beyond Django's own)
4. Backend: python manage.py runserver (serves on http://localhost:8000, including GET /health)
5. Frontend: cd frontend && npm install
6. Frontend: npm run dev (serves the Next.js app; by default calls the API at http://localhost:8000 per src/lib/api.ts, unless NEXT_PUBLIC_API_BASE_URL is set)
7. Optional: docker compose up db to run the approved PostgreSQL 16 database locally (not yet wired into the Django settings shown in this codebase)
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| frontend dev | `cd frontend && npm run dev` | Starts the Next.js dev server for the generated screens |
| frontend build | `cd frontend && npm run build` | Builds a static export into frontend/out/ (output: "export" in next.config.ts); no typecheck or lint runs during build |
| frontend preview | `cd frontend && npm run preview` | Serves the built out/ directory on http://127.0.0.1:4173 |
| backend migrate | `cd backend && python manage.py migrate --run-syncdb` | Creates database tables from the current models (scaffold ships no migrations) |
| backend runserver | `cd backend && python manage.py runserver` | Runs the Django development server, including the GET /health endpoint |
| db via compose | `docker compose up db` | Starts a PostgreSQL 16 container as defined in docker-compose.yml |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `frontend` | Next.js 15 static-export app with the approved, generated screens; builds to out/ |
| `frontend/src` | App source: generated API client/schema (api/), shared UI blocks (blocks/), and lib utilities (lib/) |
| `frontend/e2e` | Playwright end-to-end specs and support helpers |
| `backend` | Django REST Framework service; currently only exposes a health check |
| `backend/app` | The generated Django app: models.py, serializers.py, api/ views, urls.py (all currently empty stubs) |
| `backend/config` | Django project config: settings.py, urls.py (root URLConf incl. /health), wsgi.py |
| `backend/tests` | pytest test suite: unit/ and integration/ (includes test_health.py) |
| `backend/scripts` | export_openapi.py, used by the frontend's gen:api script to produce the OpenAPI spec |
| `.devcontainer` | Devcontainer configuration for a consistent dev environment |
| `.quorq` | Platform metadata (handoff.json) used by the Quorq AI SDLC platform |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Frontend never calls fetch directly for the API; all calls go through the generated client in src/api/client.ts (regenerated via npm run gen:api from the backend's OpenAPI spec)
- Frontend is a static export: every page is a client component, with no server components, route handlers, or server actions (next.config.ts)
- Session auth token is stored in localStorage (src/lib/api.ts) and sent as a bearer token ahead of the shared project bearer
- next build intentionally skips typecheck/lint (ignoreBuildErrors, ignoreDuringBuilds); npm run typecheck and npm run lint are the real gates
- Backend follows one-module-per-concern: models.py for models, serializers.py with one serializer per model, app/api/ for one views module per architecture component, app/urls.py for that component's routes
- Backend has no migrations folder; tables are created via manage.py migrate --run-syncdb
- Backend linting/formatting via ruff (ruff.toml); frontend via ESLint + Prettier
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| frontend unit | `cd frontend && npm test` | Runs Vitest component tests (vitest run --passWithNoTests) |
| frontend e2e | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests from e2e/; without E2E_BASE_URL it boots the backend and a built frontend preview locally first |
| frontend e2e browser install | `cd frontend && npm run test:e2e:install` | Installs the Chromium browser Playwright needs |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the app (CI gate) |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs tsc --noEmit |
| backend tests | `cd backend && pytest` | Runs unit and integration tests (incl. the /health check); writes JUnit XML to reports/junit/pytest.xml |
| backend lint | `cd backend && ruff check .` | Lints the backend with ruff |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Frontend screens don't reflect any real data when backend is running | This is expected: per frontend/README.md, screens still run on seeded sample data and have not been wired to the generated API yet |
| `next build` succeeds despite type errors | next.config.ts sets typescript.ignoreBuildErrors and eslint.ignoreDuringBuilds; run npm run typecheck and npm run lint separately to catch issues |
| Backend has almost no routes beyond /health | Expected: no architecture/data model had been approved when the repo was generated, so app/models.py, app/serializers.py, and app/urls.py are intentionally empty stubs |
| Playwright e2e run fails to start the backend | The webServer config expects a .venv/bin/python at backend/.venv; create that virtualenv and install backend/requirements.txt there, or set E2E_BASE_URL to point at an already-running deployment |
| pytest can't import the project when run from another directory | Run pytest from backend/ so pytest.ini's pythonpath = . resolves config.settings correctly |
<!-- sdlc:auto:end troubleshooting -->
