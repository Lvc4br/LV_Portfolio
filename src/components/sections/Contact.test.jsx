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
    vi.spyOn(window, "alert").mockImplementation(() => {});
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
    expect(screen.queryByText("lucatoniolo.br@gmail.com")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /copiar e-mail/i })).not.toBeInTheDocument();
  });

  it("keeps the public form disabled until contact delivery is explicitly enabled", () => {
    render(<Contact />);
    expect(screen.getByRole("button", { name: /enviar mensagem/i })).toBeDisabled();
    expect(screen.getByText(/envio público permanece desativado/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends JSON to the portfolio API and reports success when explicitly enabled", async () => {
    vi.stubEnv("VITE_CONTACT_ENABLED", "true");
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
      privacy_notice_version: "2027-01-01",
    });
    expect(await screen.findByRole("status")).toHaveTextContent(/enviada com sucesso/i);
    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining("mantenha a mensagem respeitosa"));
    expect(tracker.track).toHaveBeenCalledWith("contact_submit");
  });

  it("requires a non-empty message, accepts a one-character multilingual greeting and enforces 280 characters", async () => {
    vi.stubEnv("VITE_CONTACT_ENABLED", "true");
    fetch.mockResolvedValue({ ok: true, json: async () => ({ status: "received" }) });
    render(<Contact />);

    const message = screen.getByLabelText("Mensagem");
    expect(message).toBeRequired();
    expect(message).toHaveAttribute("minLength", "1");
    expect(message).toHaveAttribute("maxLength", "280");

    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Visitante" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "visitante@example.com" } });
    fireEvent.change(message, { target: { value: "嗨" } });
    fireEvent.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    const [, options] = fetch.mock.calls[0];
    expect(JSON.parse(options.body).message).toBe("嗨");
    expect(await screen.findByRole("status")).toHaveTextContent(/enviada com sucesso/i);
  });

  it("rejects a whitespace-only message before sending", () => {
    vi.stubEnv("VITE_CONTACT_ENABLED", "true");
    render(<Contact />);
    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Visitante" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "visitante@example.com" } });
    fireEvent.change(screen.getByLabelText("Mensagem"), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("checkbox", { name: /estou ciente/i }));
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/ao menos um caractere/i);
  });

  it("does not send personal data to a third-party provider when the API is not configured", () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    render(<Contact />);
    expect(screen.getByRole("button", { name: /enviar mensagem/i })).toBeDisabled();
    expect(screen.getByText(/nenhum dado será enviado a terceiros/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /linkedin para solicitar um canal alternativo de contato/i })).toHaveAttribute("href", "https://www.linkedin.com/in/luca-toniolo/");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("shows a warning and inline error when moderation blocks a message", async () => {
    vi.stubEnv("VITE_CONTACT_ENABLED", "true");
    fetch.mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({
        detail: {
          code: "message_blocked",
          message: "Sua mensagem contém linguagem ofensiva ou ameaçadora e não foi enviada à caixa de entrada. O registro foi preservado em uma área restrita para análise de segurança e eventual apuração de incidente; ele não será publicado como menção. Reformule o texto com respeito se deseja entrar em contato.",
        },
      }),
    });
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    render(<Contact />);
    fillAndSubmit();

    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(alert).toHaveBeenCalledTimes(2);
    expect(alert).toHaveBeenNthCalledWith(1, expect.stringContaining("mantenha a mensagem respeitosa"));
    expect(alert).toHaveBeenNthCalledWith(2, expect.stringContaining("preservado em uma área restrita"));
    expect(await screen.findByRole("alert")).toHaveTextContent(/mensagem não foi enviada/i);
    expect(tracker.track).not.toHaveBeenCalled();
  });

});