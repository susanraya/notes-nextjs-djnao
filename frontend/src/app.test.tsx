import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import NotesPage from "./app/notes/page";
import RootLayout from "./app/layout";

// The page is a client component and may navigate. There is no App Router
// outside the app, so the two hooks it can reach are stubbed.
const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, replace }),
  usePathname: () => "/",
}));

describe("Notes", () => {
  it("renders without crashing", () => {
    const { container } = render(<NotesPage />);
    expect(container.firstChild).not.toBeNull();
  });

  it("[AC-019] opens directly to the notes list, with no login, sign-up, or auth step", () => {
    render(<NotesPage />);
    // The notes screen renders its heading straight away; nothing gates it
    // behind a login or sign-up step.
    expect(screen.getByText("Notes")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /sign in/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /sign up/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /log in/i })).toBeNull();
    expect(screen.queryByLabelText(/password/i)).toBeNull();
  });

  it("[AC-020] has no account, profile, or sign-in UI on the notes screen", () => {
    render(<NotesPage />);
    expect(screen.queryByRole("link", { name: /account/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /profile/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /sign in/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /sign up/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /log out/i })).toBeNull();
  });

  it("[AC-020] the app shell's navigation offers only Notes, no account/profile/sign-in links", () => {
    render(
      <RootLayout>
        <NotesPage />
      </RootLayout>,
    );
    const links = screen.getAllByRole("link").map((link) => link.textContent);
    expect(links).toEqual(["Notes"]);
  });

  it("[AC-023] the notes screen never surfaces payment, subscription or billing UI", () => {
    const { container } = render(
      <RootLayout>
        <NotesPage />
      </RootLayout>,
    );
    const text = container.textContent || "";
    expect(text).not.toMatch(
      /pay|billing|subscription|upgrade|premium|checkout|invoice|price|plan\b|trial|credit card/i,
    );
    expect(screen.queryByRole("button", { name: /pay|upgrade|subscribe|checkout/i })).toBeNull();
    expect(
      screen.queryByRole("link", { name: /pay|upgrade|subscribe|billing|pricing/i }),
    ).toBeNull();
  });
});
