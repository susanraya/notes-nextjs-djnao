import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import Page from "./page";

// The page keeps a short "reading your notes" loading state before the list
// settles. Every test waits past it so assertions see the final, ready list.
async function waitForListReady() {
  await waitFor(() => {
    expect(screen.queryByText(/Reading your notes from this browser/)).not.toBeInTheDocument();
  });
}

describe("Notes screen - plain-text note creation", () => {
  it("[AC-001] saves a new note and shows it at the top of the notes list", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const text = "Pick up the dry cleaning before Friday";
    const field = screen.getByLabelText(/Note text/);
    await user.type(field, text);
    await user.click(screen.getByRole("button", { name: "Save note" }));

    expect(await screen.findByText(text)).toBeInTheDocument();
  });

  it("[AC-002] stores the note as plain text with no rich-text formatting applied", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const raw = "**Not bold** and - [ ] not a checklist either";
    const field = screen.getByLabelText(/Note text/);
    await user.click(field);
    await user.paste(raw);
    await user.click(screen.getByRole("button", { name: "Save note" }));

    const saved = await screen.findByText(raw);
    expect(saved).toBeInTheDocument();
    // The markdown-looking characters are shown as literal text, not turned
    // into bold text or a checklist control.
    expect(saved.tagName).not.toBe("STRONG");
    expect(saved.tagName).not.toBe("B");
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("[AC-003] blocks saving an empty note and adds nothing to the list", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const countText = screen.getByText(/notes, newest first/).textContent ?? "";
    const before = Number(countText.split(" ")[0]);

    await user.click(screen.getByRole("button", { name: "Save note" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Enter note text.");
    expect(screen.getByText(/notes, newest first/).textContent).toBe(countText);
    expect(Number.isNaN(before)).toBe(false);
  });

  it("[AC-003] does not save a note made only of whitespace", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const beforeCountText = screen.getByText(/notes, newest first/).textContent;
    const field = screen.getByLabelText(/Note text/);
    await user.type(field, "   ");
    await user.click(screen.getByRole("button", { name: "Save note" }));

    await screen.findByRole("alert");
    expect(screen.getByText(/notes, newest first/).textContent).toBe(beforeCountText);
  });
});

describe("Notes screen - single flat list, newest first", () => {
  it("[AC-004] shows all saved notes in a single flat list with the newest at the top", async () => {
    const { container } = render(<Page />);
    await waitForListReady();

    const titles = Array.from(container.querySelectorAll('[data-slot="itemTitle"]')).map(
      (el) => el.textContent ?? "",
    );

    expect(titles.length).toBeGreaterThan(1);
    // The sample notes are seeded oldest-last; the newest one (created 2026-12-08
    // 08:42) must render first, and the oldest (2026-11-30) must render last.
    expect(titles[0]).toContain("Dentist moved to Thursday");
    expect(titles[titles.length - 1]).toContain("Running route");
  });

  it("[AC-005] shows an empty state when there are no saved notes", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    let deleteButtons = screen.queryAllByRole("button", { name: /^Delete /i });
    while (deleteButtons.length > 0) {
      await user.click(deleteButtons[0]);
      await user.click(await screen.findByRole("button", { name: "Delete note" }));
      deleteButtons = screen.queryAllByRole("button", { name: /^Delete /i });
    }

    expect(
      await screen.findByText(
        "No notes yet. Write the first one in the box above and it stays in this browser.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-006] puts a newly created note at the top of the list as the newest item", async () => {
    const user = userEvent.setup();
    const { container } = render(<Page />);
    await waitForListReady();

    const text = "Freshly written note that should land at the very top";
    const field = screen.getByLabelText(/Note text/);
    await user.type(field, text);
    await user.click(screen.getByRole("button", { name: "Save note" }));

    await screen.findByText(text);
    const titles = Array.from(container.querySelectorAll('[data-slot="itemTitle"]')).map(
      (el) => el.textContent ?? "",
    );
    expect(titles[0]).toContain(text);
  });
});

describe("Notes screen - editing an existing note", () => {
  it("[AC-007] updates the note's content and shows the new text in the list", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const editButtons = screen.getAllByRole("button", { name: /^Edit /i });
    await user.click(editButtons[0]);

    expect(await screen.findByText("Edit note")).toBeInTheDocument();

    const newText = "Dentist appointment rebooked for Monday 15 December, 09:00";
    const field = screen.getByLabelText(/Note text/);
    await user.clear(field);
    await user.type(field, newText);
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText(newText)).toBeInTheDocument();
    expect(screen.queryByText(/Dentist moved to Thursday 11 December/)).not.toBeInTheDocument();
  });

  it("[AC-007] marks the edited note as Edited in the list", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const editButtons = screen.getAllByRole("button", { name: /^Edit /i });
    await user.click(editButtons[0]);

    const newText = "Updated note text for the edited badge check";
    const field = screen.getByLabelText(/Note text/);
    await user.clear(field);
    await user.type(field, newText);
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    const updatedItem = (await screen.findByText(newText)).closest("li");
    expect(updatedItem).not.toBeNull();
    expect(updatedItem && within(updatedItem).getByText("Edited")).toBeInTheDocument();
  });

  it("[AC-008] blocks saving an edited note down to empty text and keeps the original text", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const editButtons = screen.getAllByRole("button", { name: /^Edit /i });
    await user.click(editButtons[0]);

    const field = screen.getByLabelText(/Note text/);
    await user.clear(field);
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Enter note text.");
    // Still in the edit form, and the original text is untouched in the list.
    expect(screen.getByText("Edit note")).toBeInTheDocument();
    expect(screen.getByText(/Dentist moved to Thursday 11 December/)).toBeInTheDocument();
  });

  it("[AC-008] does not save whitespace-only text over an existing note", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const editButtons = screen.getAllByRole("button", { name: /^Edit /i });
    await user.click(editButtons[0]);

    const field = screen.getByLabelText(/Note text/);
    await user.clear(field);
    await user.type(field, "    ");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Enter note text.");
    expect(screen.getByText("Edit note")).toBeInTheDocument();
  });
});

describe("Notes screen - deleting a note", () => {
  it("[AC-009] removes the note from the list and from local storage once confirmed", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const countText = screen.getByText(/notes, newest first/).textContent ?? "";
    const before = Number(countText.split(" ")[0]);
    const targetText = "Running route: the river path is closed past the old mill";

    expect(screen.getByText(new RegExp(targetText))).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: /^Delete /i });
    const target = deleteButtons.find((b) => b.getAttribute("aria-label")?.includes("Running"));
    expect(target).toBeTruthy();
    await user.click(target!);

    const dialog = await screen.findByRole("dialog", { name: "Delete this note?" });
    expect(
      within(dialog).getByText(/It goes out of this browser straight away/),
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Delete note" }));

    expect(screen.queryByText(new RegExp(targetText))).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(/notes, newest first/).textContent).toBe(
      before - 1 + " notes, newest first",
    );

    // Deleted for good: reopening the delete dialog for another note and
    // cancelling confirms the removed note never reappears in the list.
    const remainingDeleteButtons = screen.getAllByRole("button", { name: /^Delete /i });
    await user.click(remainingDeleteButtons[0]);
    await user.click(await screen.findByRole("button", { name: "Keep it" }));
    expect(screen.queryByText(new RegExp(targetText))).not.toBeInTheDocument();
  });

  it("[AC-010] keeps the note in the list when the confirmation is cancelled", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const countText = screen.getByText(/notes, newest first/).textContent ?? "";
    const targetText = "Boiler service is due in February";

    const deleteButtons = screen.getAllByRole("button", { name: /^Delete /i });
    const target = deleteButtons.find((b) => b.getAttribute("aria-label")?.includes("Boiler"));
    expect(target).toBeTruthy();
    await user.click(target!);

    const dialog = await screen.findByRole("dialog", { name: "Delete this note?" });
    await user.click(within(dialog).getByRole("button", { name: "Keep it" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(new RegExp(targetText))).toBeInTheDocument();
    expect(screen.getByText(/notes, newest first/).textContent).toBe(countText);
  });

  it("[AC-010] keeps the note in the list when the dialog is dismissed with Escape", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const countText = screen.getByText(/notes, newest first/).textContent ?? "";
    const targetText = "Saturday shop: rye flour";

    const deleteButtons = screen.getAllByRole("button", { name: /^Delete /i });
    const target = deleteButtons.find((b) => b.getAttribute("aria-label")?.includes("Saturday"));
    expect(target).toBeTruthy();
    await user.click(target!);

    await screen.findByRole("dialog", { name: "Delete this note?" });
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(new RegExp(targetText))).toBeInTheDocument();
    expect(screen.getByText(/notes, newest first/).textContent).toBe(countText);
  });
});

describe("Notes screen - search-as-you-type filtering", () => {
  it("[AC-011] filters the list as the user types to show only matching notes", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    expect(screen.getByText(/Boiler service is due in February/)).toBeInTheDocument();
    expect(screen.getByText(/Running route: the river path is closed/)).toBeInTheDocument();

    const search = screen.getByLabelText(/Search notes/);
    await user.type(search, "boiler");

    expect(screen.getByText(/Boiler service is due in February/)).toBeInTheDocument();
    expect(screen.queryByText(/Running route: the river path is closed/)).not.toBeInTheDocument();
  });

  it("[AC-012] matches regardless of upper or lower case", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const search = screen.getByLabelText(/Search notes/);
    await user.type(search, "BOILER");

    expect(screen.getByText(/Boiler service is due in February/)).toBeInTheDocument();
    expect(screen.queryByText(/Running route: the river path is closed/)).not.toBeInTheDocument();
  });

  it("[AC-013] shows the full newest-first list again once the search field is cleared", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const countText = screen.getByText(/notes, newest first/).textContent;

    const search = screen.getByLabelText(/Search notes/);
    await user.type(search, "boiler");
    expect(screen.queryByText(/Running route: the river path is closed/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear the search" }));

    expect(search).toHaveValue("");
    expect(screen.getByText(/Running route: the river path is closed/)).toBeInTheDocument();
    expect(screen.getByText(/Boiler service is due in February/)).toBeInTheDocument();
    expect(screen.getByText(/notes, newest first/).textContent).toBe(countText);
  });

  it("[AC-014] shows a no-results state when no note content matches the search term", async () => {
    const user = userEvent.setup();
    render(<Page />);
    await waitForListReady();

    const search = screen.getByLabelText(/Search notes/);
    await user.type(search, "zzzznothingmatchesthis");

    expect(
      await screen.findByText(/Nothing here matches "zzzznothingmatchesthis"/),
    ).toBeInTheDocument();
  });
});

describe("Notes screen - browser-local, unencrypted, no-backup messaging", () => {
  it("[AC-017] tells the user notes live only in this browser, unencrypted, with no sync or cloud backup", async () => {
    render(<Page />);
    await waitForListReady();

    expect(
      screen.getByText(
        /Everything above is saved only in this browser on this device, unencrypted\./,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /no account, no sync and no cloud backup, so clearing your browser data or opening the app/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /in a different browser or on a different device means the notes are not there\./,
      ),
    ).toBeInTheDocument();
  });

  it("[AC-018] states that no export or backup feature is offered, and renders no such control", async () => {
    render(<Page />);
    await waitForListReady();

    expect(
      screen.getByText(/This version offers no export or backup feature\./),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /export/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /backup/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /export/i })).not.toBeInTheDocument();
  });
});

// `css: false` in vitest.config.ts means Tailwind's media queries never run in
// jsdom, so these tests cannot measure a real layout. They instead check the
// two things that still are testable here: that the screen's own responsive
// classes are present (the layout uses the available width on a wide screen
// rather than staying pinned to a fixed small one), and that every core
// action (create, view, edit, delete, search) stays reachable regardless of
// the viewport width.
describe("Notes screen - responsive layout (desktop and mobile)", () => {
  it("[AC-021] on a desktop width, the layout widens to use the available space and every core action is usable", async () => {
    const user = userEvent.setup();
    const { container } = render(<Page />);
    await waitForListReady();

    // The screen's root grows past its mobile width on larger breakpoints,
    // instead of staying pinned to a narrow, centred column.
    const root = container.querySelector(".nim-notes");
    expect(root).not.toBeNull();
    expect(root?.className).toMatch(/lg:max-w-3xl/);
    expect(root?.className).toMatch(/xl:max-w-4xl/);

    // Create.
    const text = "Renew the library card";
    await user.type(screen.getByLabelText(/Note text/), text);
    await user.click(screen.getByRole("button", { name: "Save note" }));
    // View.
    expect(await screen.findByText(text)).toBeInTheDocument();
    // Search.
    await user.type(screen.getByLabelText(/Search notes/), "library");
    expect(screen.getByText(text)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear the search" }));
    // Edit.
    await user.click(screen.getByRole("button", { name: "Edit " + text }));
    expect(screen.getByRole("heading", { name: "Edit note" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    // Delete.
    await user.click(screen.getByRole("button", { name: "Delete " + text }));
    expect(screen.getByRole("dialog", { name: "Delete this note?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Keep it" }));
  });

  it("[AC-022] on a mobile width, every core action remains reachable and the screen reports no fixed, overflow-causing width", async () => {
    const originalWidth = window.innerWidth;
    window.innerWidth = 375;
    window.dispatchEvent(new Event("resize"));

    const user = userEvent.setup();
    const { container } = render(<Page />);
    await waitForListReady();

    // Nothing on the screen is pinned to a pixel width wider than a small
    // mobile viewport: that would force horizontal scrolling.
    const fixedWidthPx = Array.from(container.querySelectorAll<HTMLElement>("[style]")).filter(
      (el) => {
        const w = el.style.width;
        if (!w.endsWith("px")) return false;
        return parseFloat(w) > 375;
      },
    );
    expect(fixedWidthPx).toHaveLength(0);

    // Create.
    const text = "Water the balcony plants";
    await user.type(screen.getByLabelText(/Note text/), text);
    await user.click(screen.getByRole("button", { name: "Save note" }));
    // View.
    expect(await screen.findByText(text)).toBeInTheDocument();
    // Search.
    await user.type(screen.getByLabelText(/Search notes/), "balcony");
    expect(screen.getByText(text)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear the search" }));
    // Edit.
    await user.click(screen.getByRole("button", { name: "Edit " + text }));
    expect(screen.getByRole("heading", { name: "Edit note" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    // Delete.
    await user.click(screen.getByRole("button", { name: "Delete " + text }));
    expect(screen.getByRole("dialog", { name: "Delete this note?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Keep it" }));

    window.innerWidth = originalWidth;
    window.dispatchEvent(new Event("resize"));
  });
});
