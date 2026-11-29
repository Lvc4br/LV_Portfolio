import { useState } from "react";
import tracker from "../../lib/analytics.js";

const MAX_CHARS = 280;
const BASE_PATH = import.meta.env.BASE_URL;
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export default function Contact() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    setSending(true);
    setSent(false);
    setError("");

    if (!API_BASE_URL) {
      setError("O formulário estará disponível assim que a API do portfólio for publicada.");
      setSending(false);
      return;
    }

    try {
      const formData = new FormData(form);
      const payload = {
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        subject: "Contato pelo portfólio",
        message: String(formData.get("message") || "").trim(),
        honeypot: "",
      };

      const response = await fetch(`${API_BASE_URL}/api/v1/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("A API recusou o envio.");

      const result = await response.json();
      if (result.status !== "received") throw new Error("Resposta inesperada da API.");

      form.reset();
      setMessage("");
      setSent(true);
      tracker.track("contact_submit");
    } catch {
      setError("Não foi possível enviar a mensagem. Tente novamente ou entre em contato pelo LinkedIn.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="section contact">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">08 / Contato</span>
          <div>
            <h2 className="section-title">Vamos construir algo claro, útil e memorável.</h2>
            <p className="section-copy">
              Estou aberto a estágios, oportunidades júnior em front-end e colaborações de design à programação
              em que pensamento visual e clareza de produto sejam importantes.
            </p>
          </div>
        </div>

        <div className="contact__links"><a href="https://www.linkedin.com/in/luca-toniolo/" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="https://github.com/Lvc4br" target="_blank" rel="noreferrer">GitHub ↗</a><a href={`${BASE_PATH}curriculo`}>Currículo ↗</a></div>

        <form className="contact__form" onSubmit={handleSubmit}>
          <label>
            Nome
            <input required name="name" autoComplete="name" placeholder="Seu nome" />
          </label>

          <label>
            E-mail
            <input required type="email" name="email" autoComplete="email" placeholder="voce@exemplo.com" />
          </label>

          <label>
            Mensagem
            <textarea
              required
              name="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              minLength={10}
              maxLength={MAX_CHARS}
              rows={3}
              aria-describedby="contact-message-count"
            />
            <span className="char-count" id="contact-message-count" aria-live="polite" aria-atomic="true">
              {message.length} / {MAX_CHARS}
            </span>
          </label>

          <div className="contact__consent">
            <input id="contact-privacy-consent" type="checkbox" name="privacy_consent" value="yes" required />
            <label htmlFor="contact-privacy-consent">
              Estou ciente de que meu nome, e-mail e mensagem serão usados para responder a este contato, conforme o{" "}
              <a href={`${BASE_PATH}privacidade`}>Aviso de Privacidade</a>. Sem marcar esta caixa, não será possível enviar a mensagem.
            </label>
          </div>

          <button className="button button--solid" type="submit" disabled={sending}>
            {sending ? "Enviando..." : "Enviar mensagem →"}
          </button>

          <div className="contact__feedback" aria-live="polite" aria-atomic="true">
            {sent && <p role="status">Sua mensagem foi enviada com sucesso.</p>}
            {error && <p role="alert">{error}</p>}
          </div>
        </form>
      </div>
    </section>
  );
}
