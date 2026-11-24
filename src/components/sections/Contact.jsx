import { useState } from "react";
import tracker from "../../lib/analytics.js";

const MAX_CHARS = 280;

export default function Contato() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [message, setMensagem] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    setSending(true);
    setSent(false);
    setError("");

    try {
      const response = await fetch("https://getform.io/f/anlqkeea", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("O serviço de contato recusou o envio.");
      }

      form.reset();
      setMensagem("");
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
            <h2 className="section-title">Vamos construir algo claro, útil e marcante.</h2>
            <p className="section-copy">
              Estou aberto a estágios, oportunidades júnior em front-end e colaborações entre design e desenvolvimento,
              especialmente em projetos que valorizem pensamento visual e clareza de produto.
            </p>
          </div>
        </div>

        <div className="contact__links"><a href="https://www.linkedin.com/in/luca-toniolo/" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="https://github.com/Lvc4br" target="_blank" rel="noreferrer">GitHub ↗</a><a href={`${import.meta.env.BASE_URL}curriculo-luca-toniolo.pdf`} target="_blank" rel="noreferrer">Currículo ↗</a></div>

        <form className="contact__form" onSubmit={handleSubmit}>
          <label>
            Nome
            <input required name="name" autoComplete="name" placeholder="Seu nome" />
          </label>

          <label>
            E-mail
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              placeholder="seuemail@exemplo.com"
            />
          </label>

          <label>
            Mensagem
            <textarea
              required
              name="message"
              value={message}
              onChange={(event) => setMensagem(event.target.value)}
              maxLength={MAX_CHARS}
              rows={3}
              aria-describedby="contact-message-count"
            />
            <span className="char-count" id="contact-message-count" aria-live="polite" aria-atomic="true">
              {message.length} / {MAX_CHARS}
            </span>
          </label>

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