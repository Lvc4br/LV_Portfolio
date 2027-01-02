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
          <p className="resume-page__muted">Última atualização: 1º de janeiro de 2027</p>
        </header>

        <section className="resume-page__section">
          <h2>Responsável pelo tratamento</h2>
          <p>
            O responsável por este portfólio é Luca Toniolo. Quando a API própria estiver
            operacional, o formulário da página de contato será o canal para dúvidas,
            solicitações e exercício dos seus direitos. Enquanto o formulário estiver
            desabilitado, use o perfil público do LinkedIn apenas para solicitar um canal
            alternativo de atendimento; não envie dados pessoais ou documentos por mensagem
            nessa plataforma.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Dados enviados pelo formulário</h2>
          <p>
            O formulário coleta nome, endereço de e-mail e conteúdo da mensagem, além
            da confirmação de ciência deste aviso, data e hora do registro e versão do
            aviso apresentada no envio. Em produção, o envio público permanece
            desabilitado até que a API própria, o banco de dados e as condições de
            privacidade estejam validados. Durante a validação técnica, um ambiente de
            Preview pode habilitar o formulário exclusivamente para um banco isolado
            de testes; esses registros não integram a base de produção e o Preview não
            é destinado ao recebimento de contatos reais. Quando habilitado em produção,
            os dados serão enviados ao backend do portfólio e armazenados no banco de
            dados do projeto para receber, ler e responder à solicitação. Não há
            encaminhamento automático para serviços externos de formulários.
          </p>
          <p>
            O formulário só será habilitado após a configuração da API pública em HTTPS.
            A infraestrutura de hospedagem do backend e o provedor de banco de dados
            poderão processar os dados estritamente para manter o serviço. A localização
            do armazenamento e o prazo de retenção deverão ser informados de acordo com
            a configuração efetivamente ativada antes da abertura do formulário ao público.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Moderação e segurança das mensagens</h2>
          <p>
            As mensagens podem passar por análise automática de linguagem para identificar
            insultos explícitos, ameaças e outros sinais de abuso. Essa análise usa regras
            e léxicos locais; seus resultados são indicativos e podem exigir revisão humana.
            Mensagens identificadas com sinais explícitos de ameaça ou abuso podem ser
            recusadas e preservadas em uma área restrita de quarentena, separada da caixa
            de entrada comum. O registro pode incluir nome, e-mail, assunto, texto enviado,
            data e hora, categorias, justificativas e pontuações da análise.
          </p>
          <p>
            O conteúdo em quarentena não é publicado nem usado automaticamente como
            depoimento ou menção. O acesso é limitado à administração do portfólio.
            A preservação pode apoiar a análise de incidentes e, quando cabível, o
            exercício regular de direitos; não há publicação nem encaminhamento automático
            a terceiros ou autoridades. Os registros devem ser revistos periodicamente,
            mantidos apenas pelo período necessário à segurança, ao exercício regular de
            direitos ou ao cumprimento de obrigações legais, e eliminados quando deixarem
            de ser necessários.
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
            serviço de hospedagem do backend e provedor do banco de dados quando a API própria
            estiver ativa; hospedagem estática do site; e, se configurado, o endpoint
            Nexo para estatísticas técnicas. A infraestrutura e a localização do armazenamento serão detalhadas antes da
            ativação pública do formulário.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Seus direitos</h2>
          <p>
            Nos termos da legislação aplicável, incluindo a LGPD, você pode solicitar
            confirmação do tratamento, acesso, correção, informação sobre compartilhamento
            e, quando cabível, anonimização, bloqueio, eliminação ou revogação do
            consentimento. Quando o serviço estiver ativo, as mensagens serão mantidas
            pelo período necessário para responder e acompanhar o contato profissional,
            sendo revistas para exclusão quando deixarem de ser necessárias. Como o
            formulário ainda está desabilitado, não há envio de solicitações por ele neste
            momento. Para solicitar um canal alternativo para exercer seus direitos, entre
            em contato pelo <a href="https://www.linkedin.com/in/luca-toniolo/" target="_blank" rel="noreferrer">perfil público no LinkedIn</a>,
            sem incluir dados pessoais sensíveis ou documentos na mensagem inicial.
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
