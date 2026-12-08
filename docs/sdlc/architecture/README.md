# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-STACK · approved · source: architecture:v1

Approved technology stack: Next.js 15 frontend, Django 5.1 backend, PostgreSQL 16 database, all hosted on AWS.

Frontend: Next.js 15 (alternatives considered: Remix, Vite+React) - exported as static files, hosts the entire app (list, editor, live search, responsive layout) running in-browser against IndexedDB with no server dependency. Backend: Django 5.1 (no alternatives - approved stack) - provisioned only to satisfy the platform baseline, exposes a health endpoint, stores no note data. Database: PostgreSQL 16 (no alternatives - approved stack) - provisioned to satisfy the platform baseline; no application tables created since notes live in browser IndexedDB. Cloud: AWS (no alternatives - approved stack) - S3+CloudFront serve the static frontend; App Runner and RDS cover the provisioned backend baseline.

### ARCH-COMP-WEB · approved · source: architecture:web_app

Notes Web App (Next.js 15) is the full product UI, with no login/account UI.

Opens straight to the notes list; handles create/view/edit/delete; provides live case-insensitive search; responsive desktop/mobile layout; all persistence routed through the local store component. No login or account UI exists anywhere in this component.

### ARCH-COMP-STORE · approved · source: architecture:local_store

Browser Local Store (IndexedDB via Dexie) persists all notes on-device, newest-first.

Persists notes in IndexedDB, returns them newest-first, applies updates and deletes. No data is sent to a server. Losing or clearing the browser loses the notes - this is an accepted risk per NFR-002/NFR-003.

**Related:** NFR-002, NFR-003

### ARCH-COMP-API · approved · source: architecture:api

Provisioned Django Backend (Django 5.1) satisfies the platform baseline only; it stores no note data.

Exposes only a health endpoint (GET /health). Performs no note logic and stores no note content, keeping all note content on the user's device per NFR-001.

**Related:** NFR-001

### ARCH-COMP-DB · approved · source: architecture:db

Provisioned PostgreSQL 16 database satisfies the platform baseline only; it holds no user notes.

Holds no user notes. Notes live only in the browser, as agreed with the product owner. No application tables are created for notes.

### ARCH-PATH-CREATE · approved · source: architecture:critical_path:create

Create-and-persist flow: user types text, app validates, saves locally, and re-renders the list.

User types plain text and saves. The app rejects empty text. On valid save, the note is written to IndexedDB with a creation timestamp, and the list re-renders with the new note at the top (newest-first).

### ARCH-PATH-SEARCH · approved · source: architecture:critical_path:search

Live search flow: in-memory case-insensitive substring filtering as the user types.

As the user types in the search field, loaded notes are filtered in-memory using case-insensitive substring matching and the list re-renders. Clearing the field restores the full newest-first list. When nothing matches, a no-results state is shown.

### ARCH-PATH-DELETE · approved · source: architecture:critical_path:delete

Delete-with-confirmation flow: deletion requires explicit user confirmation before it takes effect.

User chooses delete and must confirm. On confirm, the note is removed from IndexedDB and from the list. On cancel, nothing changes.

### ARCH-DATA · approved · source: architecture:entities

Single data entity, note, defines the app's entire data model.

note entity fields: id, text, createdAt, updatedAt. This is the only entity in the system; it lives entirely in the browser's IndexedDB.

### ARCH-API · approved · source: architecture:endpoints

The only backend endpoint is a health check; it carries no note data.

GET /health - liveness/readiness probe for the provisioned Django backend. Returns a static status and touches no note data, consistent with notes never leaving the device (NFR-001).

**Related:** NFR-001

### ARCH-DEPLOY · approved · source: architecture:deployment_nodes

Deployment topology: static frontend on S3/CloudFront, minimal provisioned backend and database on AWS.

Frontend Static Hosting: AWS S3 + CloudFront serving the Next.js 15 static export (HTML/JS/CSS). Provisioned Backend: AWS App Runner running Django 5.1 under gunicorn. Provisioned Database: AWS RDS for PostgreSQL 16. The backend and database exist to satisfy the platform baseline and hold no note data.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web_app | Notes Web App | Next.js 15 | The full product UI: opens straight to the notes list, handles create/view/edit/delete, live case-insensitive search, responsive desktop/mobile layout, and all persistence through the local store. No login or account UI. | local_store |
| local_store | Browser Local Store | IndexedDB (via Dexie) | Persists notes on-device in IndexedDB, returns them newest-first, and applies updates and deletes. No data is sent to a server; losing or clearing the browser loses the notes (accepted risk, NFR-002/NFR-003). | — |
| api | Provisioned Django Backend | Django 5.1 | Provisioned to satisfy the platform baseline. Exposes only a health endpoint; stores no note data and performs no note logic, keeping all note content on the user's device per NFR-001. | db |
| db | Provisioned PostgreSQL | PostgreSQL 16 | Provisioned to satisfy the platform baseline. Holds no user notes; notes live only in the browser as agreed with the product owner. | — |

```mermaid
graph TD
  c_web_app["Notes Web App"]
  c_local_store["Browser Local Store"]
  c_api["Provisioned Django Backend"]
  c_db["Provisioned PostgreSQL"]
  c_web_app --> c_local_store
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Create and persist a note

User types plain text and saves; the app rejects empty text, writes the note to IndexedDB with a creation timestamp, and the list re-renders with the new note at the top.

- **Components:** web_app, local_store
- **Modules:** NoteEditor, notesRepository, notesStore(state)
- **Key functions:** createNote(text), validateNonEmpty(text), putNote(note), listNotesNewestFirst()

```mermaid
sequenceDiagram
  participant U as User
  participant UI as NoteEditor
  participant R as notesRepository
  participant DB as IndexedDB
  U->>UI: Type text and Save
  UI->>UI: validateNonEmpty(text)
  alt text is empty
    UI-->>U: Block save - no empty note
  else has text
    UI->>R: createNote(text)
    R->>DB: putNote(note with createdAt)
    DB-->>R: ok
    R->>DB: listNotesNewestFirst()
    DB-->>R: notes
    R-->>UI: updated list
    UI-->>U: Note shown at top
  end
```

### Live search filtering

As the user types in the search field, the loaded notes are filtered in-memory with case-insensitive substring matching and the list re-renders; clearing the field restores the full newest-first list, and no matches shows a no-results state.

- **Components:** web_app, local_store
- **Modules:** SearchBar, NotesList, notesStore(state)
- **Key functions:** onQueryChange(query), filterNotes(notes, query), renderList(filtered)

```mermaid
sequenceDiagram
  participant U as User
  participant S as SearchBar
  participant ST as notesStore
  participant L as NotesList
  U->>S: Type query
  S->>ST: onQueryChange(query)
  ST->>ST: filterNotes(notes, query.toLowerCase)
  ST-->>L: filtered notes
  alt no matches
    L-->>U: No-results state
  else matches
    L-->>U: Filtered list newest first
  end
```

### Delete with confirmation

User chooses delete and must confirm; on confirm the note is removed from IndexedDB and the list, on cancel nothing changes.

- **Components:** web_app, local_store
- **Modules:** NotesList, ConfirmDialog, notesRepository
- **Key functions:** requestDelete(id), confirmDelete(id), deleteNote(id)

```mermaid
sequenceDiagram
  participant U as User
  participant L as NotesList
  participant D as ConfirmDialog
  participant R as notesRepository
  participant DB as IndexedDB
  U->>L: Tap delete
  L->>D: open confirm
  alt user cancels
    D-->>U: Dialog closed - note kept
  else user confirms
    D->>R: deleteNote(id)
    R->>DB: remove(id)
    DB-->>R: ok
    R-->>L: updated list
    L-->>U: Note removed
  end
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Frontend Static Hosting | AWS S3 + CloudFront | Next.js 15 static export (HTML/JS/CSS) | CDN edge caching; effectively scales to zero cost | dev |
| Provisioned Backend | AWS App Runner | Django 5.1 (gunicorn) | Minimal single instance; health endpoint only | dev |
| Provisioned Database | AWS RDS for PostgreSQL | PostgreSQL 16 | Smallest instance; holds no note data | dev |

| Source | Target | Protocol |
|---|---|---|
| Provisioned Backend | Provisioned Database | PostgreSQL/TLS |

```mermaid
graph LR
  n_Frontend_Static_Hosting["Frontend Static Hosting<br/>AWS S3 + CloudFront"]
  n_Provisioned_Backend["Provisioned Backend<br/>AWS App Runner"]
  n_Provisioned_Database["Provisioned Database<br/>AWS RDS for PostgreSQL"]
  n_Provisioned_Backend -->|"PostgreSQL/TLS"| n_Provisioned_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | Next.js 15 | [ADR-0001](adr/frontend.md) |
| Backend | Django 5.1 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
