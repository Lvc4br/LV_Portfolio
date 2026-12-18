import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Resume from "./Resume.jsx";

describe("Resume page", () => {
  it("exposes the print-to-PDF action and invokes the browser print dialog", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<Resume />);

    fireEvent.click(screen.getByRole("button", { name: /baixar currículo em pdf/i }));

    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();
  });

  it("does not attribute unverified Python automation deliveries to the EGT role", () => {
    render(<Resume />);

    expect(screen.queryByText(/desenvolvendo soluções em Python para automatizar tarefas/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Atuação em atividades de desenvolvimento de sistemas/i)).toBeInTheDocument();
    expect(screen.getByText(/o escopo das tarefas, as ferramentas utilizadas e as entregas específicas estão em consolidação/i)).toBeInTheDocument();
  });

  it("keeps the EGT-owned GED out of public CV project links", () => {
    render(<Resume />);

    expect(screen.queryByRole("link", { name: /especificação/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/GED — Gerenciador de Engenharia e Documentos/i)).not.toBeInTheDocument();
  });

  it("keeps the public contact route and professional profile links available", () => {
    render(<Resume />);

    expect(screen.getByRole("link", { name: /contato pelo formulário do portfólio/i }))
      .toHaveAttribute("href", `${import.meta.env.BASE_URL}contact`);
    expect(screen.getByRole("link", { name: /linkedin/i }))
      .toHaveAttribute("href", "https://linkedin.com/in/luca-toniolo");
    expect(screen.getByRole("link", { name: /github/i }))
      .toHaveAttribute("href", "https://github.com/Lvc4br");
  });
});
