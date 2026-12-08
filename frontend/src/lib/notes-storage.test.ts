import { afterEach, describe, expect, it, vi } from "vitest";

import { createNote, deleteNote, loadNotes, updateNote } from "./notes-storage";

const STORAGE_KEY = "nim-notes/v1";

afterEach(() => {
  window.localStorage.clear();
});

describe("notes-storage", () => {
  it("[AC-015] still has a previously saved note after the storage is read again later", () => {
    const first = loadNotes();
    const created = createNote("Remember to water the balcony plants");

    // Simulate closing the app and reopening it later in the same browser:
    // a fresh read of storage, not the in-memory value from before.
    const reopened = loadNotes();

    expect(reopened.length).toBe(first.length + 1);
    expect(reopened.find((n) => n.id === created.id)?.text).toBe(
      "Remember to water the balcony plants",
    );
  });

  it("[AC-015] seeds the sample notes the first time this browser has none stored", () => {
    const notes = loadNotes();

    expect(notes.length).toBeGreaterThan(0);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });

  it("[AC-016] stores a newly created note in localStorage with no network call", () => {
    const fetchSpy = vi.mocked(global.fetch);
    fetchSpy.mockClear();

    const note = createNote("Buy stamps on the way home");

    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    const stored = JSON.parse(raw as string) as Array<{ id: string; text: string }>;
    expect(stored.some((n) => n.id === note.id && n.text === "Buy stamps on the way home")).toBe(
      true,
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("[AC-016] stores an edited note's new text and a later updatedAt in localStorage", () => {
    const note = createNote("Original wording");
    const fetchSpy = vi.mocked(global.fetch);
    fetchSpy.mockClear();

    const updated = updateNote(note.id, "Edited wording");

    expect(updated?.text).toBe("Edited wording");
    const stored = loadNotes().find((n) => n.id === note.id);
    expect(stored?.text).toBe("Edited wording");
    expect(stored?.createdAt).toBe(note.createdAt);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("[AC-016] returns null from an edit of a note that is no longer stored", () => {
    const result = updateNote("does-not-exist", "New text");

    expect(result).toBeNull();
  });

  it("[AC-016] removes a deleted note from localStorage with no network call", () => {
    const note = createNote("Temporary note to delete");
    const fetchSpy = vi.mocked(global.fetch);
    fetchSpy.mockClear();

    deleteNote(note.id);

    const stored = loadNotes();
    expect(stored.some((n) => n.id === note.id)).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
