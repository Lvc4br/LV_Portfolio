import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Contact from "./Contact.jsx";

vi.mock("../../lib/analytics.js", () => ({
  default: { track: vi.fn() },
}));

describe("Contact privacy acknowledgement", () => {
  it("requires visitors to acknowledge the privacy notice before submitting", () => {
    render(<Contact />);

    const consent = screen.getByRole("checkbox", { name: /li e concordo/i });
    expect(consent).toBeRequired();
    expect(screen.getByRole("link", { name: /aviso de privacidade/i })).toHaveAttribute("href", "/privacidade");
  });
});
