import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Contact from "./Contact.jsx";
import tracker from "../../lib/analytics.js";

vi.mock("../../lib/analytics.js", () => ({
  default: { track: vi.fn() },
}));

describe("Contact form", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.test");
    vi.stubGlobal("fetch", vi.fn());
    vi.mocked(tracker.track).mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  function fillAndSubmit() {
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Visitante" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "visitante@example.com" } });
    fireEvent.change(screen.getByLabelText("Mensagem"), { target: { value: "Gostaria de conversar sobre um projeto." } });
    fireEvent.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }));
  }

  it("requires privacy acknowledgement and preserves privacy and resume links", () => {
    render(<Contact />);
    expect(screen.getByRole("checkbox", { name: /estou ciente/i })).toBeRequired();
    expect(screen.getByRole("link", { name: /aviso de privacidade/i })).toHaveAttribute("href", `${import.meta.env.BASE_URL}privacidade`);
    expect(screen.getByRole("link", { name: /currículo/i })).toHaveAttribute("href", `${import.meta.env.BASE_URL}curriculo`);
    expect(screen.getByRole("link", { name: "lucatoniolo.br@gmail.com" })).toHaveAttribute("href", "mailto:lucatoniolo.br@gmail.com");
  });

  it("copies the published contact email and announces the result", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<Contact />);
    fireEvent.click(screen.getByRole("button", { name: /copiar e-mail/i }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("lucatoniolo.br@gmail.com"));
    expect(await screen.findByText(/e-mail copiado para a área de transferência/i)).toBeInTheDocument();
  });

  it("announces when clipboard access is unavailable and keeps the mail link", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    render(<Contact />);
    fireEvent.click(screen.getByRole("button", { name: /copiar e-mail/i }));

    expect(await screen.findByText(/não foi possível copiar automaticamente/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "lucatoniolo.br@gmail.com" })).toBeInTheDocument();
  });

  it("sends JSON to the portfolio API and reports success", async () => {
    fetch.mockResolvedValue({ ok: true, json: async () => ({ status: "received" }) });
    render(<Contact />);
    fillAndSubmit();

    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("https://api.example.test/api/v1/contact");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toMatchObject({
      name: "Visitante",
      email: "visitante@example.com",
      subject: "Contato pelo portfólio",
      message: "Gostaria de conversar sobre um projeto.",
      honeypot: "",
      privacy_consent: true,
      privacy_notice_version: "2026-11-28",
    });
    expect(await screen.findByRole("status")).toHaveTextContent(/enviada com sucesso/i);
    expect(tracker.track).toHaveBeenCalledWith("contact_submit");
  });

  it("keeps the current contact provider as fallback until the API URL is configured", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    fetch.mockResolvedValue({ ok: true });
    render(<Contact />);
    fillAndSubmit();

    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(fetch.mock.calls[0][0]).toBe("https://getform.io/f/anlqkeea");
    expect(fetch.mock.calls[0][1].body).toBeInstanceOf(FormData);
    expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    expect(await screen.findByRole("status")).toHaveTextContent(/enviada com sucesso/i);
  });
});
