import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CodePlayground from "./CodePlayground.jsx";

describe("CodePlayground", () => {
  it("starts with an executable project catalogue example", () => {
    render(<CodePlayground />);
    expect(screen.getByRole("heading", { name: /from code to working interface/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /project catalogue/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText(/editable html, css and javascript code/i).value).toContain("ATEM Mini Pro");
    expect(screen.getByTitle("Sandboxed code preview")).toHaveAttribute("sandbox", "allow-scripts");
    expect(screen.getByText(/not embedded builds of the linked projects/i)).toBeInTheDocument();
  });

  it("switches examples and runs edited source in the isolated preview", () => {
    render(<CodePlayground />);
    fireEvent.click(screen.getByRole("button", { name: /product configurator/i }));
    const editor = screen.getByLabelText(/editable html, css and javascript code/i);
    expect(editor.value).toContain("Estimated total");
    fireEvent.change(editor, { target: { value: "<h1>Custom test</h1>" } });
    fireEvent.click(screen.getByRole("button", { name: /run preview/i }));
    expect(screen.getByTitle("Sandboxed code preview")).toHaveAttribute("srcdoc", expect.stringContaining("Custom test"));
  });
});
