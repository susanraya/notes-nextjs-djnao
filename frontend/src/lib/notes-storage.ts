// Browser-local persistence for notes (US-006).
//
// Every note a person writes stays in this browser: nothing here calls the
// network or the generated API client. Notes are read from and written to
// `localStorage` only, so closing the app and reopening it later on the same
// device and browser finds the same notes (AC-015), and every save, edit or
// delete is reflected in that local storage the moment it completes
// (AC-016). No note content is ever sent to or kept on a server (NFR-001).

export type Note = {
  id: string;
  text: string;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "nim-notes/v1";

// Shown the first time this browser opens the app, before anyone has written
// anything of their own. Once a note is created, edited or deleted the
// stored list takes over and these are no longer read from here again.
const SAMPLE_NOTES: Note[] = [
  {
    id: "n-8",
    text: "Dentist moved to Thursday 11 December, 08:30. Bring the referral letter from Dr Okonkwo.",
    createdAt: "2026-12-08T08:42:00",
    updatedAt: "2026-12-08T08:42:00",
  },
  {
    id: "n-7",
    text: "Boiler service is due in February. The engineer said the pressure should sit near 1.3 bar, top it up before then.",
    createdAt: "2026-12-08T07:15:00",
    updatedAt: "2026-12-08T07:15:00",
  },
  {
    id: "n-6",
    text: "Saturday shop: rye flour, two tins of chickpeas, oat milk, lemons, something for Mira's lunchbox.",
    createdAt: "2026-12-07T19:05:00",
    updatedAt: "2026-12-07T19:05:00",
  },
  {
    id: "n-5",
    text: "Newsletter idea: write up what went wrong with the December deploy and what we actually changed afterwards.",
    createdAt: "2026-12-07T13:20:00",
    updatedAt: "2026-12-07T13:20:00",
  },
  {
    id: "n-4",
    text: "Books Petra recommended: The Dawn of Everything, A Month in Siena, Piranesi.",
    createdAt: "2026-12-05T21:40:00",
    updatedAt: "2026-12-05T21:40:00",
  },
  {
    id: "n-3",
    text: "Call the letting agent about the radiator in the back room. They open at 09:00 and close for lunch at 13:00.",
    createdAt: "2026-12-04T10:12:00",
    updatedAt: "2026-12-06T16:28:00",
  },
  {
    id: "n-2",
    text: "Train leaves Oslo S at 07:34 on the 19th. Carriage 3, seat 42. Station is 20 minutes on foot from the flat.",
    createdAt: "2026-12-02T18:55:00",
    updatedAt: "2026-12-02T18:55:00",
  },
  {
    id: "n-1",
    text: "Running route: the river path is closed past the old mill, cut up through Fossveien instead.",
    createdAt: "2026-11-30T07:02:00",
    updatedAt: "2026-11-30T07:02:00",
  },
];

function hasStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStored(): Note[] | null {
  if (!hasStorage()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Note[]) : null;
  } catch {
    // Storage holding something unreadable (corrupt JSON, a stale shape) is
    // treated the same as no storage yet: the caller falls back to seeding.
    return null;
  }
}

function writeStored(notes: Note[]): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // A full or unavailable store (private browsing, quota) must not crash
    // the screen; the in-memory list the caller already holds still works
    // for the rest of this session, it just will not survive a reload.
  }
}

function newId(): string {
  return "n-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

/** Reads every note kept in this browser, seeding the sample notes on first use. */
export function loadNotes(): Note[] {
  const stored = readStored();
  if (stored) return stored;
  writeStored(SAMPLE_NOTES);
  return SAMPLE_NOTES;
}

/** Saves a new note to this browser and returns it. */
export function createNote(text: string): Note {
  const now = new Date().toISOString();
  const note: Note = { id: newId(), text, createdAt: now, updatedAt: now };
  writeStored([note, ...loadNotes()]);
  return note;
}

/** Updates a note's text in this browser. Returns the updated note, or null if it is gone. */
export function updateNote(id: string, text: string): Note | null {
  const notes = loadNotes();
  let updated: Note | null = null;
  const next = notes.map((n) => {
    if (n.id !== id) return n;
    updated = { ...n, text, updatedAt: new Date().toISOString() };
    return updated;
  });
  if (updated) writeStored(next);
  return updated;
}

/** Removes a note from this browser for good; there is no server copy to fall back to. */
export function deleteNote(id: string): void {
  writeStored(loadNotes().filter((n) => n.id !== id));
}
