# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK · approved · source: requirements:technology-stack

Technology stack approved by the product owner; design must use exactly these, no substitutions.

Backend: Django 5.1. Frontend: Next.js 15. Cloud: AWS, chosen because the app is just static files served to desktop/mobile browsers with no heavy backend or data to host, scales to near-zero cost for a single-user free app, and is the one cloud option available. Database: PostgreSQL 16, provisioned only to satisfy the platform requirement — notes are confirmed to be stored locally in the browser (IndexedDB) with no server-side storage or sync, so notes never touch this database; it is the one option available.

### REQ-SERVICES · approved · source: requirements:technology-stack

The app needs no real backend services for its core function: note storage and logic live entirely client-side in the browser.

AWS is used only to serve static files to any browser, cheaply and reliably, at effectively zero cost for a single-user free app. A Django backend and PostgreSQL database are provisioned to satisfy the platform's required stack, but notes themselves are never sent to or stored by either — all note data is confined to the user's browser (IndexedDB), with no server-side storage, sync, or cloud backup service in use.

### REQ-SCOPE · approved · source: requirements:scope

Delivery scope is lightweight: a no-login, local-only plain-text notes app with create/view/edit/delete/search, responsive on desktop and mobile. Cross-device sync and cloud backup are explicitly out of scope.

In scope: create a plain-text note; view all notes in a single flat list, newest first; edit an existing note; delete a note; case-insensitive search that filters the list as you type; open straight to notes with no login step; responsive layout for desktop and mobile; notes stored locally in the browser only (no server storage, sync, or cloud backup); no user accounts, login, or authentication; plain text only (no formatting, images, attachments, or checklists); free app with no payments or billing; no note export or backup feature. Out of scope: cross-device sync / cloud backup of notes — not to be designed or built.

### REQ-FEAT-OPENING · approved · source: requirements:functional:Opening the app

The app opens directly to the notes list, with no login/account step and no cost for any feature.

Open straight to notes: app opens directly to the notes list with no login, sign-up, or authentication step; no account, profile, or sign-in options appear anywhere. Use the app for free: every feature (create, view, edit, delete, search) is available at no cost, with no payment, subscription, or billing step ever required.

### REQ-FEAT-NOTESLIST · approved · source: requirements:functional:Notes list

All notes show in one flat list, newest first, with a clear empty state when there are none.

See all notes newest first: all saved notes appear in a single flat list with the newest note at the top; when there are no notes, the list shows a clear empty state indicating there are no notes yet.

### REQ-FEAT-WRITING · approved · source: requirements:functional:Writing notes

Users can create, edit, and delete plain-text notes, with guards against empty notes and accidental deletion.

Create a plain-text note: start a new note, type plain text, save it so it appears at the top of the list; notes are plain text only (no formatting, images, attachments, checklists); a note with no text is not saved. Edit an existing note: open an existing note, change its text, save; the updated text is shown in the list; if all text is cleared, the app either prevents saving the empty note or treats it as a deletion rather than keeping a blank note. Delete a note: delete a note after confirming the action, which removes it from the list and from local storage; if the user cancels the confirmation, the note is kept.

### REQ-FEAT-SEARCH · approved · source: requirements:functional:Searching notes

A search field filters the notes list live, case-insensitively, as the user types.

Search and filter notes: a search field filters the list as the user types, showing only notes whose content matches the typed text using case-insensitive matching; clearing the search restores the full list newest first; a no-results message is shown when nothing matches.

### REQ-FEAT-SAVING · approved · source: requirements:functional:Saving on your device

Notes are saved locally in the browser on the user's device, with no server sync and no export/backup feature.

Save notes in this browser: creating, editing, or deleting a note saves the change locally in the browser on the user's device, with no data sent to a server; saved notes persist when the user reopens the app later in the same browser on the same device. No export or backup: the app offers no export or backup feature, consistent with agreed scope; notes live only in the current browser and are not copied anywhere else.

### REQ-FEAT-DEVICE · approved · source: requirements:functional:Using on any device

The layout adapts for both desktop and mobile browsers, with all core actions usable and no horizontal scrolling on mobile.

Works on desktop and mobile: the layout adapts to the screen so the app is comfortable to use on both desktop and mobile browsers; all core actions (create, view, edit, delete, search) remain usable, and on mobile the layout fits the smaller screen without horizontal scrolling.

### NFR-001 · approved · source: requirements:NFR-001

Privacy: notes stay on the user's device only.

Notes are stored only in the user's own browser on their device, and no note content is sent to or stored on any server. The data belongs to the single person using that browser.

### NFR-002 · approved · source: requirements:NFR-002

Privacy (accepted risk): notes are stored unencrypted on the device.

Notes are stored unencrypted in the browser, so anyone with access to that browser on the device can read them; no encryption of local notes is provided in this version. This risk is accepted.

### NFR-003 · approved · source: requirements:NFR-003

Availability (accepted risk): there is no backup or recovery of notes.

There is no backup, export, or cloud copy of notes, so clearing the browser, losing the device, or switching to a different browser or device permanently loses the notes. This risk is accepted.

### NFR-004 · approved · source: requirements:NFR-004

Performance: search filters the list as the user types, with no submit or refresh needed.

The notes list updates to show only matching notes as the user types in the search field, without needing to submit or refresh.

### NFR-005 · approved · source: requirements:NFR-005

Compatibility: the app is responsive on both desktop and mobile browsers.

The app works as a responsive web application on both desktop and mobile browsers, keeping all core actions usable and avoiding horizontal scrolling on small mobile screens.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-08

**Capabilities in scope:** Create a plain-text note, View all notes in a single flat list, newest first, Edit an existing note, Delete a note, Search notes by case-insensitive text, filtering the list as you type, Open straight to the notes with no login step, Responsive layout for desktop and mobile browsers, Notes stored locally in the browser; no server storage, sync, or cloud backup, No user accounts, login, or authentication, Plain text notes only (no formatting, images, attachments, or checklists), Free app with no payments or billing, No note export or backup feature

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | Django | — |
| cloud | AWS | The app is a set of static files served to desktop and mobile browsers, with no heavy backend or data to host. AWS can serve that cheaply and reliably to anyone, anywhere, and scales to effectively zero cost for a single-user free app. It's the one cloud option available and comfortably covers simple static web delivery. |
| database | PostgreSQL | You confirmed notes are stored locally in the browser (IndexedDB) with no server-side storage or sync, so the product itself needs no central database. PostgreSQL is the one option available and is provisioned here only to satisfy the platform — your notes never touch it; they live on the user's device as agreed. |
| frontend | Next.js | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Note Management

Create, view, edit, and delete plain-text personal notes shown in a single flat list, newest first. Notes are plain text only — no rich-text formatting, images, attachments, or checklists.

### US-001: Create a plain-text note

**Priority:** critical

> As a personal notes user, I want to create a new plain-text note, so that I can quickly jot down something I want to remember.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the notes screen | I start a new note, type some plain text, and save it | the note is saved and appears in the notes list |
| AC-002 | I have typed text into a new note | the note is saved | it is stored as plain text with no rich-text formatting, images, attachments, or checklists applied |
| AC-003 | I start a new note but enter no text | I try to save it | no empty note is created (the app either prevents saving or discards the empty note) |

### US-002: View all notes in a single flat list, newest first

**Priority:** critical

> As a personal notes user, I want to see all my notes in one flat list ordered newest first, so that my most recent notes are easy to find.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have several saved notes | I open the app or return to the notes list | all notes are shown in a single flat list with the newest at the top |
| AC-005 | I have no saved notes | I view the notes list | an empty state is shown indicating there are no notes yet |
| AC-006 | I create a new note | I return to the list | the new note appears at the top as the newest item |

### US-003: Edit an existing note

**Priority:** high

> As a personal notes user, I want to edit the text of an existing note, so that I can update or correct what I previously wrote.

| ID | Given | When | Then |
|---|---|---|---|
| AC-007 | I have an existing note | I open it, change the text, and save | the note's content is updated and the new text is shown in the list |
| AC-008 | I am editing an existing note | I clear all the text and save | the app either prevents saving an empty note or treats it as deletion rather than keeping a blank note |

### US-004: Delete a note

**Priority:** high

> As a personal notes user, I want to delete a note I no longer need, so that my list only contains notes that matter to me.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I have an existing note | I choose to delete it and confirm | the note is removed from the list and is no longer stored locally |
| AC-010 | I choose to delete a note | I am asked to confirm and I cancel | the note is not deleted and remains in the list |

## EPIC-002: Search Notes

Find notes with a simple case-insensitive text match over note content that filters the list as the user types.

### US-005: Filter notes by case-insensitive search as I type

**Priority:** high

> As a personal notes user, I want to search my notes and have the list filter as I type, so that I can quickly find a note without scrolling the whole list.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I have several notes | I type text into the search field | the list updates as I type to show only notes whose content matches the typed text |
| AC-012 | I type search text in a different letter case than the note content | the list filters | matching is case-insensitive so notes match regardless of upper or lower case |
| AC-013 | I have an active search term | I clear the search field | the full list of notes is shown again, newest first |
| AC-014 | no note content matches my search term | the list filters | an empty/no-results state is shown indicating nothing matched |

## EPIC-003: Local Browser Storage

Notes are stored locally in the user's browser on their own device (e.g. IndexedDB/localStorage). There is no server-side storage, no cross-device sync, and no cloud backup. Because data is browser-local and unencrypted, clearing or losing the browser loses the notes; no export or backup feature is included in this version.

### US-006: Persist notes locally in the browser

**Priority:** critical

> As a personal notes user, I want my notes to be saved in this browser on this device, so that they are still there when I come back later without needing an account.

| ID | Given | When | Then |
|---|---|---|---|
| AC-015 | I have created notes in this browser | I close the app and reopen it later in the same browser on the same device | my previously saved notes are still present |
| AC-016 | I save, edit, or delete a note | the action completes | the change is stored locally in the browser (e.g. IndexedDB/localStorage) with no data sent to a server |

### US-007: Understand that browser-local data can be lost

**Priority:** medium

> As a personal notes user, I want to understand that my notes live only in this browser and are not backed up, so that I am not surprised if clearing the browser or switching devices loses them.

| ID | Given | When | Then |
|---|---|---|---|
| AC-017 | my notes are stored only in this browser and are unencrypted | the browser storage is cleared or I open the app in a different browser or device | the notes are not present there, consistent with there being no sync or cloud backup (ASSUMPTION: no export/backup feature is included in this version) |
| AC-018 | I am using the app | I look for a way to export or back up my notes | no export or backup feature is offered, consistent with the agreed scope |

## EPIC-004: Access, Platform, and Cost

The app opens straight to the notes with no login, accounts, or authentication, works responsively on desktop and mobile browsers, and is free with no payments or billing.

### US-008: Open straight to notes with no login

**Priority:** critical

> As a personal notes user, I want the app to open directly to my notes without any login or account step, so that I can start reading and writing notes immediately.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I open the app | it loads | I see my notes list directly with no login, sign-up, or authentication step (ASSUMPTION: no user accounts or authentication of any kind) |
| AC-020 | I am using the app | I look for account, profile, or sign-in options | none are present, consistent with there being no accounts or authentication |

### US-009: Use the app responsively on desktop and mobile browsers

**Priority:** high

> As a personal notes user, I want the app to work well on both desktop and mobile browser screen sizes, so that I can use my notes comfortably on whichever device I have.

| ID | Given | When | Then |
|---|---|---|---|
| AC-021 | I open the app on a desktop browser | it loads | the layout uses the available space and all core actions (create, view, edit, delete, search) are usable |
| AC-022 | I open the app on a mobile browser | it loads | the layout adapts to the smaller screen and all core actions remain usable without horizontal scrolling |

### US-010: Use the app free of charge

**Priority:** medium

> As a personal notes user, I want to use the app with no payments or billing, so that I can keep my notes without any cost or subscription.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | I am using the app | I use any feature (create, view, edit, delete, search) | no payment, subscription, or billing step is ever required |
<!-- sdlc:auto:end epics -->
