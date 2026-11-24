import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CodePlayground from "./CodePlayground.jsx";

describe("CodePlayground", () => {
  it("starts with an exemplo executável de catálogo de projetos", () => {
    render(<CodePlayground />);
    expect(screen.getByRole("heading", { name: /do código à interface funcional/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /catálogo de projetos/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText(/código html, css e javascript editável/i).value).toContain("ATEM Mini Pro");
    expect(screen.getByTitle("Prévia isolada do código")).toHaveAttribute("sandbox", "allow-scripts");
    expect(screen.getByText(/não são versões incorporadas dos projetos vinculados/i)).toBeInTheDocument();
  });

  it("switches examples and runs edited source in the isolated preview", () => {
    render(<CodePlayground />);
    fireEvent.click(screen.getByRole("button", { name: /configurador de produto/i }));
    const editor = screen.getByLabelText(/código html, css e javascript editável/i);
    expect(editor.value).toContain("Total estimado");
    fireEvent.change(editor, { target: { value: "<h1>Custom test</h1>" } });
    fireEvent.click(screen.getByRole("button", { name: /executar prévia/i }));
    expect(screen.getByTitle("Prévia isolada do código")).toHaveAttribute("srcdoc", expect.stringContaining("Custom test"));
  });
});
