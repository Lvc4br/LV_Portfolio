import { useState } from "react";
import tracker from "../../lib/analytics.js";

const MAX_CHARS = 280;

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

    try {
      const response = await fetch("https://getform.io/f/anlqkeea", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("The contact service rejected the submission.");
      }

      form.reset();
      setMessage("");
      setSent(true);
      tracker.track("contact_submit");
    } catch {
      setError("The message could not be sent. Please try again or contact me via LinkedIn.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="section contact">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">08 / Contact</span>
          <div>
            <h2 className="section-title">Let’s build something clear, useful, and memorable.</h2>
            <p className="section-copy">
              I’m open to internships, junior front-end opportunities, and design-to-code
              collaborations where visual thinking and product clarity matter.
            </p>
          </div>
        </div>

        <div className="contact__links"><a href="https://www.linkedin.com/in/luca-toniolo/" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="https://github.com/Lvc4br" target="_blank" rel="noreferrer">GitHub ↗</a><a href={`${import.meta.env.BASE_URL}curriculo-luca-toniolo.pdf`} target="_blank" rel="noreferrer">Resume ↗</a></div>

        <form className="contact__form" onSubmit={handleSubmit}>
          <label>
            Name
            <input required name="name" autoComplete="name" placeholder="Your name" />
          </label>

          <label>
            Email
            <input
              required
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>

          <label>
            Message
            <textarea
              required
              name="message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={MAX_CHARS}
              rows={3}
              aria-describedby="contact-message-count"
            />
            <span className="char-count" id="contact-message-count" aria-live="polite" aria-atomic="true">
              {message.length} / {MAX_CHARS}
            </span>
          </label>

          <button className="button button--solid" type="submit" disabled={sending}>
            {sending ? "Sending..." : "Send message →"}
          </button>

          <div className="contact__feedback" aria-live="polite" aria-atomic="true">
            {sent && <p role="status">Your message was sent successfully.</p>}
            {error && <p role="alert">{error}</p>}
          </div>
        </form>
      </div>
    </section>
  );
}