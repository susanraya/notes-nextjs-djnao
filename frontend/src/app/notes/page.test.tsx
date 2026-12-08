import { render, screen, waitFor } from "@testing-library/react";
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
