import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Code from "./CodeTeaser.jsx";

describe("Home animated code terminal", () => {
  it("keeps language controls in a separate, stable toolbar", () => {
    render(<Code />);

    const terminal = document.querySelector(".code-window");
    const toolbar = within(terminal).getByRole("group", { name: /escolher linguagem/i });
    const editor = within(terminal).getByLabelText(/exemplo ilustrativo em javascript/i);

    expect(terminal).toContainElement(toolbar);
    expect(terminal).toContainElement(editor);
    expect(editor).toHaveAttribute("aria-live", "off");
    expect(toolbar).toBeInTheDocument();
  });

  it("changes the selected language and file without moving the toolbar in the DOM", () => {
    render(<Code />);

    const terminal = document.querySelector(".code-window");
    const toolbar = within(terminal).getByRole("group", { name: /escolher linguagem/i });

    fireEvent.click(within(toolbar).getByRole("button", { name: "Python" }));

    expect(within(toolbar).getByRole("button", { name: "Python" })).toHaveAttribute("aria-pressed", "true");
    expect(within(terminal).getByText("automation.py")).toBeInTheDocument();
    expect(terminal).toContainElement(toolbar);
  });
});
