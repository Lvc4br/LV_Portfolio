import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CodePlayground from "./CodePlayground.jsx";

describe("CodePlayground", () => {
  it("presents the redesigned lab and starts with an executable catalog example", () => {
    render(<CodePlayground />);

    expect(screen.getByRole("heading", { name: /do primeiro ajuste ao resultado em tela/i })).toBeInTheDocument();
    expect(screen.getByText(/código ao vivo/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /catálogo/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText(/código editável em html, css e javascript/i).value).toContain("ATEM Mini Pro");

    const preview = screen.getByTitle("Prévia isolada do código");
    expect(preview).toHaveAttribute("sandbox", "allow-scripts");
    expect(preview.getAttribute("sandbox")).not.toContain("allow-same-origin");
    expect(preview.getAttribute("srcdoc")).toContain("connect-src 'none'");
    expect(preview.getAttribute("srcdoc")).toContain("form-action 'none'");
    expect(screen.getByText(/sem acesso à rede ou aos dados do portfólio/i)).toBeInTheDocument();
  });

  it("switches examples and runs edited source in the isolated preview", () => {
    render(<CodePlayground />);
    fireEvent.click(screen.getByRole("button", { name: /produto/i }));

    const editor = screen.getByLabelText(/código editável em html, css e javascript/i);
    expect(editor.value).toContain("Total estimado");

    fireEvent.change(editor, { target: { value: "<h1>Custom test</h1>" } });
    expect(screen.getByRole("status")).toHaveTextContent(/alterações no editor/i);

    fireEvent.click(screen.getByRole("button", { name: /executar alterações/i }));
    expect(screen.getByTitle("Prévia isolada do código")).toHaveAttribute("srcdoc", expect.stringContaining("Custom test"));
    expect(screen.getByRole("status")).toHaveTextContent(/prévia atualizada/i);
  });

  it("restores the selected example and clears unapplied edits", () => {
    render(<CodePlayground />);
    const editor = screen.getByLabelText(/código editável em html, css e javascript/i);
    fireEvent.change(editor, { target: { value: "<h1>Temporary edit</h1>" } });
    fireEvent.click(screen.getByRole("button", { name: /^restaurar$/i }));

    expect(editor.value).toContain("ATEM Mini Pro");
    expect(screen.getByRole("status")).toHaveTextContent(/prévia atualizada/i);
  });
});
