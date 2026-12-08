# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Create a plain-text note | US-001 | 1 | local_store, note, web_app | backend/app/urls.py, backend/tests/integration/test_us001_create_note.py, frontend/playwright.config.ts, frontend/src/api/openapi.json, frontend/src/api/schema.ts +18 more | 8a4ce3e | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 2dcef15b3d50 |
| US-002 | EPIC-001 | View all notes in a single flat list, newest first | US-002 | 1 | local_store, note, web_app | backend/tests/integration/test_us002_notes_list.py, frontend/src/app/notes/page.test.tsx | bc4b1c9 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 2dcef15b3d50 |
| US-003 | EPIC-001 | Edit an existing note | US-003 | 1 | local_store, note, web_app | frontend/src/app/notes/page.test.tsx | 76ec3ce | delivered | skipped | 0 | No tests | 0/2 tested · 0/2 passing | 2dcef15b3d50 |
| US-004 | EPIC-001 | Delete a note | US-004 | 1 | local_store, note, web_app | backend/tests/integration/test_us004_delete_note.py, frontend/src/app/notes/page.test.tsx | 1ca8888 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 2dcef15b3d50 |
| US-005 | EPIC-002 | Filter notes by case-insensitive search as I type | US-005 | 2 | note, web_app | backend/tests/integration/test_us005_search_filter.py, frontend/src/app/notes/page.test.tsx | 213ebf7 | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | 2dcef15b3d50 |
| US-006 | EPIC-003 | Persist notes locally in the browser | US-006 | 1 | local_store, note, web_app | backend/tests/integration/test_us006_local_persistence.py, frontend/src/app/notes/page.tsx, frontend/src/lib/notes-storage.test.ts, frontend/src/lib/notes-storage.ts, frontend/src/test-setup.ts | 9e60bcd | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 2dcef15b3d50 |
| US-007 | EPIC-003 | Understand that browser-local data can be lost | US-007 | 1 | web_app | backend/tests/integration/test_us007_browser_local_data.py, frontend/src/app/notes/page.test.tsx, frontend/src/app/notes/page.tsx | cac7499 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 2dcef15b3d50 |
| US-008 | EPIC-004 | Open straight to notes with no login | US-008 | 1 | web_app | backend/tests/integration/test_us008_no_login.py, frontend/src/app.test.tsx | ee2d594 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 2dcef15b3d50 |
| US-009 | EPIC-004 | Use the app responsively on desktop and mobile browsers | US-009 | 2 | web_app | backend/tests/integration/test_us009_responsive.py, frontend/src/app/notes/page.test.tsx, frontend/src/app/notes/page.tsx, frontend/src/blocks/composed-page.tsx, frontend/src/blocks/data-list.tsx +2 more | 86618d2 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 2dcef15b3d50 |
| US-010 | EPIC-004 | Use the app free of charge | US-010 | 1 | — | backend/tests/integration/test_us010_free_to_use.py, frontend/src/app.test.tsx | eb752d8 | delivered | succeeded | 0 | No tests | 0/1 tested · 0/1 passing | 2dcef15b3d50 |
<!-- sdlc:auto:end matrix -->
