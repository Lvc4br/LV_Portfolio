import { useState } from "react";
import tracker from "../../lib/analytics.js";
import { getPublicApiBaseUrl, submitContactMessage } from "../../lib/portfolioApi.js";

const MAX_CHARS = 280;
const BASE_PATH = import.meta.env.BASE_URL;
export default function Contact() {
  const apiConfigured = Boolean(import.meta.env.VITE_API_BASE_URL?.trim());
  const contactEnabled = apiConfigured && import.meta.env.VITE_CONTACT_ENABLED === "true";
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending || !contactEnabled) return;
    const form = event.currentTarget;
    const normalizedMessage = String(new FormData(form).get("message") || "").trim();
    if (!normalizedMessage) {
      setError("Escreva ao menos um caractere na mensagem.");
      return;
    }

    window.alert(
      "Antes de enviar: mantenha a mensagem respeitosa e não inclua ofensas, ameaças ou conteúdo discriminatório. As mensagens passam por análise automática de segurança. Se forem identificados sinais explícitos de abuso, o envio poderá ser recusado e o registro poderá ser preservado em uma área restrita para análise de segurança e eventual apuração de incidente. Registros em quarentena não são publicados como menções ou depoimentos."
    );

    setSending(true);
    setSent(false);
    setError("");

    try {
      const formData = new FormData(form);
      const apiBaseUrl = getPublicApiBaseUrl();
      if (!apiBaseUrl) {
        throw new Error("O formulário ainda não está conectado ao banco de dados.");
      }
      await submitContactMessage({
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        subject: "Contato pelo portfólio",
        message: String(formData.get("message") || "").trim(),
        honeypot: "",
        privacy_consent: formData.get("privacy_consent") === "yes",
        privacy_notice_version: "2027-01-01",
      }, apiBaseUrl);

      form.reset();
      setMessage("");
      setSent(true);
      tracker.track("contact_submit");
    } catch (submissionError) {
      if (submissionError?.code === "message_blocked") {
        const warning = submissionError.message || "Sua mensagem contém linguagem ofensiva. Reformule o texto e tente novamente.";
        window.alert(warning);
        setError("A mensagem não foi enviada. Revise o texto e tente novamente.");
      } else {
        setError(apiConfigured ? "Não foi possível enviar a mensagem. Tente novamente em alguns instantes." : "O formulário ainda não está conectado ao banco de dados. O envio ficará disponível assim que a API entrar em produção.");
      }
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
              Estou aberto a oportunidades profissionais em desenvolvimento de sistemas,
              automação, IA aplicada e 3D/Technical Art, além de colaborações que conectem software e criação visual.
            </p>
          </div>
        </div>

        <div className="contact__links"><a href="https://www.linkedin.com/in/luca-toniolo/" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="https://github.com/Lvc4br" target="_blank" rel="noreferrer">GitHub ↗</a><a href={`${BASE_PATH}curriculo`}>Visualizar currículo ↗</a></div>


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
              minLength={1}
              name="message"
              aria-label="Mensagem"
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

          <input type="hidden" name="privacy_notice_version" value="2027-01-01" />

          <div className="contact__consent">
            <input id="contact-privacy-consent" type="checkbox" name="privacy_consent" value="yes" required />
            <label htmlFor="contact-privacy-consent">
              Estou ciente de que meu nome, e-mail e mensagem serão tratados para responder ao contato e para moderação e segurança. Mensagens com sinais explícitos de abuso podem ser preservadas em quarentena restrita, conforme o{" "}
              <a href={`${BASE_PATH}privacidade`}>Aviso de Privacidade</a>. Sem marcar esta caixa, não será possível enviar a mensagem.
            </label>
          </div>

          {!contactEnabled && (
            <p className="contact__feedback" role="status">
              {apiConfigured
                ? "O endpoint está configurado no ambiente temporário, mas o envio público permanece desativado até a validação completa do backend e da persistência. Nenhum dado será enviado neste estágio."
                : "O formulário está preparado para a API própria, mas o serviço ainda não está publicado. Nenhum dado será enviado a terceiros."} Enquanto isso, use o{" "}
              <a href="https://www.linkedin.com/in/luca-toniolo/" target="_blank" rel="noreferrer">
                LinkedIn para solicitar um canal alternativo de contato
              </a>.
            </p>
          )}

          <button className="button button--solid" type="submit" disabled={sending || !contactEnabled}>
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
