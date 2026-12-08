# Data Model

<!-- sdlc:auto:start entities -->
### note

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | string (uuid) | True | — | False |
| text | string (plain text) | False | — | False |
| createdAt | number (epoch ms) | False | — | False |
| updatedAt | number (epoch ms) | False | — | False |
<!-- sdlc:auto:end entities -->

<!-- sdlc:auto:start relationships -->
_No relationships recorded._
<!-- sdlc:auto:end relationships -->

<!-- sdlc:auto:start er-diagram -->
```mermaid
erDiagram
  note {
    string__uuid_ id PK
    string__plain_text_ text
    number__epoch_ms_ createdAt
    number__epoch_ms_ updatedAt
  }
```
<!-- sdlc:auto:end er-diagram -->
