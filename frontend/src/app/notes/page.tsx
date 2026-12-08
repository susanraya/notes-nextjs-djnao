// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
"use client";
// Generated screens hold state and handle events, which a server component
// cannot do. Next.js renders on the server unless a module says otherwise.

/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { DataForm, DataList } from "@/blocks";

const { Search, Edit } = Icons;

// Notes (route: notes) - everything happens here: browse, search, write, edit, delete.

const SAMPLE_NOTES = [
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

const NOTE_FIELD = [
  {
    key: "text",
    label: "Note text",
    type: "textarea",
    required: true,
    placeholder: "Type anything you want to remember",
  },
];

export default function Screen() {
  const ink = brand.primaryColor;
  const muted = brand.neutralColor;
  const line = brand.primaryColor + "1f";
  const tint = brand.primaryColor + "08";

  const [notes, setNotes] = React.useState(SAMPLE_NOTES);
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [editingId, setEditingId] = React.useState(null);
  const [pendingDelete, setPendingDelete] = React.useState(null);
  const [status, setStatus] = React.useState(null);
  const [formKey, setFormKey] = React.useState(0);
  const dialogRef = React.useRef(null);

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  React.useEffect(() => {
    if (!pendingDelete) return;
    const onKey = (e) => {
      if (e.key === "Escape") setPendingDelete(null);
    };
    document.addEventListener("keydown", onKey);
    if (dialogRef.current) {
      const firstButton = dialogRef.current.querySelector("button");
      if (firstButton) firstButton.focus();
    }
    return () => document.removeEventListener("keydown", onKey);
  }, [pendingDelete]);

  const when = (iso) => {
    const d = new Date(iso);
    const now = new Date();
    const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const yest = new Date(now.getTime() - 86400000);
    if (d.toDateString() === now.toDateString()) return "Today, " + time;
    if (d.toDateString() === yest.toDateString()) return "Yesterday, " + time;
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  };

  const split = (text) => {
    const clean = text.replace(/\s+/g, " ").trim();
    if (clean.length <= 64) return [clean, undefined];
    const cut = clean.lastIndexOf(" ", 64);
    const head = clean.slice(0, cut > 24 ? cut : 64);
    return [head, clean.slice(head.length).trim()];
  };

  const q = query.trim().toLowerCase();
  const sorted = notes
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const filtered = q ? sorted.filter((n) => n.text.toLowerCase().includes(q)) : sorted;
  const editing = notes.find((n) => n.id === editingId) || null;

  const items = filtered.map((n) => {
    const [title, subtitle] = split(n.text);
    return {
      id: n.id,
      title,
      subtitle,
      meta: when(n.createdAt),
      badge: n.updatedAt !== n.createdAt ? "Edited" : undefined,
    };
  });

  const listState = loading ? "loading" : items.length === 0 ? "empty" : "ready";
  const emptyText = q
    ? 'Nothing here matches "' +
      query.trim() +
      '". Try a shorter word, or clear the search to see all ' +
      notes.length +
      " notes."
    : "No notes yet. Write the first one in the box above and it stays in this browser.";

  const addNote = (values) => {
    const text = String(values.text || "").trim();
    if (!text) return;
    const now = new Date().toISOString();
    setNotes((prev) => [{ id: "n-" + Date.now(), text, createdAt: now, updatedAt: now }, ...prev]);
    setQuery("");
    setFormKey((k) => k + 1);
    setStatus({ kind: "saved", text: "Saved. Your note is at the top of the list." });
  };

  const saveEdit = (values) => {
    const text = String(values.text || "").trim();
    if (!text || !editing) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === editing.id ? { ...n, text, updatedAt: new Date().toISOString() } : n,
      ),
    );
    setEditingId(null);
    setStatus({ kind: "saved", text: "Changes saved to this browser." });
  };

  const confirmDelete = () => {
    const victim = pendingDelete;
    setNotes((prev) => prev.filter((n) => n.id !== victim.id));
    if (editingId === victim.id) setEditingId(null);
    setPendingDelete(null);
    setStatus({ kind: "deleted", text: "Note deleted from this browser." });
  };

  return (
    <div
      className="nim-notes mx-auto w-full max-w-[640px] px-5 py-5"
      style={{ fontFamily: brand.fontBody, color: ink, backgroundColor: brand.backgroundColor }}
    >
      <style>{`
.nim-notes :focus-visible{outline:2px solid ${ink};outline-offset:2px;}
.nim-rise{animation:nim-rise 150ms cubic-bezier(0.4,0,0.2,1);}
.nim-fade{animation:nim-fade 100ms cubic-bezier(0.4,0,0.2,1);}
@keyframes nim-rise{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:none;}}
@keyframes nim-fade{from{opacity:0;}to{opacity:1;}}
@media (prefers-reduced-motion: reduce){.nim-rise,.nim-fade{animation:none;}}
`}</style>

      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[20px] font-semibold tracking-tight">Notes</h1>
        <UI.Badge
          className="rounded-full px-2.5 py-1 text-[12px] font-medium"
          style={{ backgroundColor: tint, color: ink, border: "1px solid " + line }}
        >
          On this device
        </UI.Badge>
      </header>
      <p className="mt-1.5 text-[14px] leading-[1.5]" style={{ color: muted }}>
        Plain text, kept in this browser. Nothing to sign in to.
      </p>

      <div role="status" aria-live="polite">
        {status ? (
          <div
            className="nim-fade mt-5 flex items-start justify-between gap-2.5 rounded-[12px] px-2.5 py-2"
            style={{ backgroundColor: tint, border: "1px solid " + line }}
          >
            <span className="flex items-center gap-2 text-[14px]">
              <Icons.CheckCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {status.text}
            </span>
            <button
              type="button"
              onClick={() => setStatus(null)}
              aria-label="Dismiss this message"
              className="-m-1 flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-100"
              style={{ color: muted }}
            >
              <Icons.X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      {editing ? (
        <UI.Card
          key={"edit-" + editing.id}
          className="nim-rise mt-5 rounded-[12px]"
          style={{ border: "1px solid " + line, backgroundColor: brand.backgroundColor }}
        >
          <UI.CardContent className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold">Edit note</h2>
                <p className="mt-1 text-[14px]" style={{ color: muted }}>
                  Written {when(editing.createdAt)}. Clearing the text will not save a blank note.
                </p>
              </div>
              <UI.Button
                type="button"
                variant="ghost"
                onClick={() => setEditingId(null)}
                className="h-11 rounded-full px-2.5 text-[14px]"
                style={{ color: muted }}
              >
                Cancel
              </UI.Button>
            </div>
            <div className="mt-2.5">
              <DataForm
                fields={NOTE_FIELD}
                defaultValues={{ text: editing.text }}
                submitLabel="Save changes"
                successMessage="Changes saved to this browser."
                onSubmit={saveEdit}
              />
            </div>
          </UI.CardContent>
        </UI.Card>
      ) : (
        <UI.Card
          className="mt-5 rounded-[12px]"
          style={{ border: "1px solid " + line, backgroundColor: brand.backgroundColor }}
        >
          <UI.CardContent className="p-5">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Icons.Plus className="h-4 w-4" aria-hidden="true" />
              New note
            </h2>
            <p className="mt-1 text-[14px] leading-[1.5]" style={{ color: muted }}>
              Just text. No formatting, no attachments, no checklists.
            </p>
            <div className="mt-2.5">
              <DataForm
                key={"new-" + formKey}
                fields={NOTE_FIELD}
                submitLabel="Save note"
                successMessage="Saved to this browser."
                onSubmit={addNote}
              />
            </div>
          </UI.CardContent>
        </UI.Card>
      )}

      <section className="mt-5" aria-labelledby="all-notes">
        <h2 id="all-notes" className="sr-only">
          All notes
        </h2>
        <UI.Label
          htmlFor="note-search"
          className="text-[12px] font-medium"
          style={{ color: muted }}
        >
          Search notes
        </UI.Label>
        <div className="relative mt-1">
          <Icons.Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
            style={{ color: muted }}
          />
          <UI.Input
            id="note-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a word from a note"
            className="h-11 rounded-[12px] pl-10 pr-11 text-[16px]"
            style={{
              border: "1px solid " + line,
              backgroundColor: brand.backgroundColor,
              color: ink,
            }}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear the search"
              className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full transition-opacity duration-100"
              style={{ color: ink }}
            >
              <Icons.X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <p
          className="mt-2.5 text-[12px]"
          style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
        >
          {loading
            ? "Reading your notes from this browser"
            : q
              ? filtered.length + " of " + notes.length + " notes match"
              : notes.length + " notes, newest first"}
        </p>

        <div className="mt-2.5">
          <DataList
            items={items}
            layout="rows"
            state={listState}
            emptyText={emptyText}
            onItemClick={(item) => {
              setStatus(null);
              setEditingId(item.id);
            }}
            actions={[
              { key: "edit", label: "Edit" },
              { key: "delete", label: "Delete" },
            ]}
            onAction={(key, item) => {
              const note = notes.find((n) => n.id === item.id);
              if (!note) return;
              setStatus(null);
              if (key === "edit") setEditingId(note.id);
              if (key === "delete") setPendingDelete(note);
            }}
          />
        </div>
      </section>

      <footer className="mt-5 pt-5" style={{ borderTop: "1px solid " + line }}>
        <h2 className="text-[14px] font-semibold">Where these notes live</h2>
        <p className="mt-1 max-w-[60ch] text-[14px] leading-[1.5]" style={{ color: muted }}>
          Everything above is saved in this browser on this device. There is no account, no sync and
          no cloud backup, so clearing your browser data or opening the app elsewhere means the
          notes are not there. This version has no export.
        </p>
      </footer>

      {pendingDelete ? (
        <div
          className="nim-fade fixed inset-0 z-50 flex items-end justify-center p-5 sm:items-center"
          style={{ backgroundColor: ink + "66" }}
          onClick={() => setPendingDelete(null)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-delete-title"
            className="nim-rise w-full max-w-[420px] rounded-[12px] p-5"
            style={{
              backgroundColor: brand.backgroundColor,
              border: "1px solid " + line,
              boxShadow: "0 10px 30px " + ink + "1f",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="confirm-delete-title"
              className="flex items-center gap-2 text-[16px] font-semibold"
            >
              <Icons.AlertCircle className="h-4 w-4" aria-hidden="true" />
              Delete this note?
            </h2>
            <p
              className="mt-2.5 rounded-[12px] px-2.5 py-2 text-[14px] leading-[1.5]"
              style={{ backgroundColor: tint, border: "1px solid " + line }}
            >
              {pendingDelete.text.length > 150
                ? pendingDelete.text.slice(0, 150).trim() + "..."
                : pendingDelete.text}
            </p>
            <p className="mt-2.5 text-[14px] leading-[1.5]" style={{ color: muted }}>
              It goes out of this browser straight away. There is no backup to bring it back from.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <UI.Button
                type="button"
                variant="outline"
                onClick={() => setPendingDelete(null)}
                className="h-11 rounded-full px-5 text-[14px] font-medium"
                style={{
                  border: "1px solid " + line,
                  backgroundColor: brand.backgroundColor,
                  color: ink,
                }}
              >
                Keep it
              </UI.Button>
              <UI.Button
                type="button"
                onClick={confirmDelete}
                className="h-11 rounded-full px-5 text-[14px] font-medium transition-colors duration-100"
                style={{ backgroundColor: ink, color: brand.backgroundColor }}
              >
                <Icons.Trash className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Delete note
              </UI.Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
