import { useState } from "react";
import "../styles/resume.css";

const ANALYTICS_OPT_OUT_KEY = "portfolio-analytics-opt-out";

function readAnalyticsPreference() {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(ANALYTICS_OPT_OUT_KEY) === "true";
  } catch {
    return false;
  }
}

export default function Privacy() {
  const [analyticsDisabled, setAnalyticsDisabled] = useState(readAnalyticsPreference);
  const [requiresReload, setRequiresReload] = useState(false);

  function updateAnalyticsPreference(disabled) {
    try {
      localStorage.setItem(ANALYTICS_OPT_OUT_KEY, String(disabled));
    } catch {
      // The global flag still applies for this page session when storage is blocked.
    }
    window.__nexoAnalyticsDisabled = disabled;
    setAnalyticsDisabled(disabled);
    setRequiresReload(!disabled);
  }

  return (
    <div className="resume-page section privacy-page">
      <div className="container resume-page__container">
        <header className="resume-page__header">
          <p className="eyebrow">Privacidade · Transparência</p>
          <h1 className="section-title">Aviso de privacidade</h1>
          <p className="resume-page__role">
            Como os dados são tratados neste portfólio e no formulário de contato.
          </p>
          <p className="resume-page__muted">Última atualização: 28 de novembro de 2026</p>
        </header>

        <section className="resume-page__section">
          <h2>Responsável pelo tratamento</h2>
          <p>
            O responsável por este portfólio é Luca Toniolo. Para dúvidas, solicitações
            ou exercício dos seus direitos sobre dados pessoais, escreva para{" "}
            <a href="mailto:lucatoniolo.br@gmail.com">lucatoniolo.br@gmail.com</a>.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Dados enviados pelo formulário</h2>
          <p>
            Se você entrar em contato pelo formulário, serão enviados o nome, o endereço
            de e-mail e o conteúdo da mensagem que você preencher. O envio também registra
            a confirmação de ciência deste aviso, a data e hora do registro e a versão
            do aviso apresentada no momento do envio. Esses dados são usados para receber,
            ler e responder à sua solicitação. Enquanto o formulário estiver usando o
            provedor externo, os dados serão enviados ao Getform. Quando a API própria
            estiver ativada, os dados serão recebidos pelo backend do portfólio e
            armazenados no banco de dados do projeto.
          </p>
          <p>
            Quando o Getform estiver recebendo o formulário, segundo a documentação do
            próprio serviço, ele também poderá registrar endereço IP, localização
            aproximada, sistema operacional, navegador e tipo de dispositivo. O Getform
            informa que armazena os dados em servidores da Amazon nos Estados Unidos e
            que, por padrão, mantém os dados enquanto a conta do titular existe; após a
            exclusão da conta, informa um prazo adicional de 30 dias para remoção.
          </p>
          <p>
            Consulte a{" "}
            <a href="https://getform.com/faq/" target="_blank" rel="noreferrer">FAQ do Getform</a>
            {" "}e a{" "}
            <a href="https://getform.com/privacy/" target="_blank" rel="noreferrer">política de privacidade do Getform</a>
            {" "}para informações fornecidas pelo próprio serviço.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Métricas de navegação</h2>
          <p>Este portfólio não utiliza Vercel Web Analytics. As métricas opcionais descritas abaixo referem-se exclusivamente ao rastreador Nexo.</p>

          <h3>Rastreador Nexo</h3>
          <div className="privacy-analytics-control" role="group" aria-label="Preferência de métricas Nexo">
            <p>{analyticsDisabled ? "Métricas Nexo desativadas neste navegador." : "Preferência Nexo permitida; a coleta só ocorre se o endpoint estiver configurado e o sinal Do Not Track não estiver ativo."}</p>
            <button
              className="button button--secondary"
              type="button"
              onClick={() => updateAnalyticsPreference(!analyticsDisabled)}
              aria-pressed={analyticsDisabled}
            >
              {analyticsDisabled ? "Reativar métricas Nexo" : "Desativar métricas Nexo"}
            </button>
            {requiresReload && (
              <p role="status">
                A preferência foi salva. Recarregue a página para inicializar novamente o rastreador.
              </p>
            )}
          </div>
          <p>
            O código do portfólio inclui um rastreador Nexo que, quando o endpoint e o
            identificador do site são configurados no ambiente de publicação, pode registrar
            visualizações de página, nomes de eventos, duração aproximada da página e
            informações técnicas de dispositivo, navegador e sistema operacional. Sem
            essas configurações, o rastreador permanece inativo. Ele
            usa um identificador aleatório de sessão armazenado no sessionStorage do
            navegador e respeita o sinal Do Not Track. O código do rastreador não envia
            o nome, o e-mail ou o texto digitado no formulário para esse endpoint.
          </p>
          <p>
            A preferência acima controla o rastreador Nexo. Os eventos são enviados
            ao serviço de coleta configurado para o site. A hospedagem e o prazo de retenção dependem da
            configuração desse serviço, portanto não é informado aqui um prazo fixo
            que não possa ser confirmado pelo código do portfólio.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Compartilhamento e transferências</h2>
          <p>
            Os dados são compartilhados com os provedores necessários à operação:
            Getform enquanto estiver configurado como receptor do formulário; o serviço
            de hospedagem do backend e o provedor do banco de dados quando a API própria
            estiver em uso; hospedagem estática do site; e, se configurado, o endpoint
            Nexo para estatísticas técnicas. A infraestrutura e a localização do
            armazenamento dependem do provedor ativo no momento do envio.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Seus direitos</h2>
          <p>
            Nos termos da legislação aplicável, incluindo a LGPD, você pode solicitar
            confirmação do tratamento, acesso, correção, informação sobre compartilhamento
            e, quando cabível, anonimização, bloqueio, eliminação ou revogação do
            consentimento. As mensagens serão mantidas pelo período necessário para
            responder e acompanhar o contato profissional, sendo revistas para exclusão
            quando deixarem de ser necessárias. Para exercer seus direitos ou solicitar
            a exclusão, utilize o e-mail informado no início desta página.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Cuidados ao enviar uma mensagem</h2>
          <p>
            Não envie dados pessoais sensíveis, documentos, senhas ou informações
            financeiras pelo formulário. O formulário é destinado apenas a mensagens
            relacionadas a contato profissional, dúvidas e colaborações.
          </p>
        </section>
      </div>
    </div>
  );
}
