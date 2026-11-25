import { useState } from "react";
import "../styles/resume.css";

export default function Privacy() {
  return (
    <div className="resume-page section privacy-page">
      <div className="container resume-page__container">
        <header className="resume-page__header">
          <p className="eyebrow">Privacidade · Transparência</p>
          <h1 className="section-title">Aviso de privacidade</h1>
          <p className="resume-page__role">
            Como os dados são tratados neste portfólio e no formulário de contato.
          </p>
          <p className="resume-page__muted">Última atualização: 24 de novembro de 2026</p>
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
            de e-mail e o conteúdo da mensagem que você preencher. Esses dados são usados
            para ler e responder à sua solicitação. O envio é feito ao Getform, serviço
            responsável por receber e disponibilizar as mensagens ao titular do site.
          </p>
          <p>
            Segundo a documentação do Getform, além dos campos preenchidos, o serviço
            registra endereço IP, localização aproximada, sistema operacional, navegador
            e tipo de dispositivo. O Getform informa que armazena os dados em servidores
            da Amazon nos Estados Unidos e que, por padrão, mantém os dados enquanto a
            conta do titular existe; após a exclusão da conta, informa um prazo adicional
            de 30 dias para remoção.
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
          <h3>Vercel Web Analytics</h3>
          <p>
            O site utiliza Vercel Web Analytics para estatísticas agregadas de acesso.
            A documentação da Vercel informa que as métricas podem incluir páginas
            acessadas, origem de referência, data e hora, localização aproximada,
            sistema operacional, navegador e tipo de dispositivo. A Vercel informa que
            o produto não usa cookies de terceiros e que o identificador de visitante
            baseado em hash expira automaticamente após 24 horas.
          </p>
          <p>
            Mais detalhes na{" "}
            <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer">
              documentação de privacidade do Vercel Web Analytics
            </a>.
          </p>

          <h3>Rastreador Nexo</h3>\n          <div className="privacy-analytics-control" role="group" aria-label="Preferência de métricas Nexo">\n            <p>{analyticsDisabled ? "Métricas Nexo desativadas neste navegador." : "Métricas Nexo estão habilitadas, salvo o sinal Do Not Track."}</p>\n            <button className="button button--secondary" type="button" onClick={() => updateAnalyticsPreference(!analyticsDisabled)} aria-pressed={analyticsDisabled}>\n              {analyticsDisabled ? "Reativar métricas Nexo" : "Desativar métricas Nexo"}\n            </button>\n            {analyticsDisabled && <p role="status">A preferência foi salva. Para reativar métricas, recarregue a página depois de escolher reativar.</p>}\n          </div>
          <p>
            O portfólio também possui um rastreador Nexo configurado para registrar
            visualizações de página, nomes de eventos, duração aproximada da página e
            informações técnicas de dispositivo, navegador e sistema operacional. Ele
            usa um identificador aleatório de sessão armazenado no sessionStorage do
            navegador e respeita o sinal Do Not Track. O código do rastreador não envia
            o nome, o e-mail ou o texto digitado no formulário para esse endpoint.
          </p>
          <p>
            Os eventos são enviados ao serviço de coleta Nexo configurado para o site.
            A hospedagem e o prazo de retenção desses eventos dependem da configuração
            desse serviço de coleta; por isso, não é informado aqui um prazo fixo que
            não possa ser confirmado pelo código do portfólio.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Compartilhamento e transferências</h2>
          <p>
            Os dados são compartilhados apenas com os provedores necessários para as
            finalidades descritas: Getform para receber o formulário, Vercel para
            hospedagem e métricas, e o endpoint Nexo configurado para estatísticas
            técnicas. O Getform informa que seus servidores de armazenamento ficam nos
            Estados Unidos. O tratamento realizado por cada provedor também está sujeito
            aos documentos e configurações próprios desses serviços.
          </p>
        </section>

        <section className="resume-page__section">
          <h2>Seus direitos</h2>
          <p>
            Nos termos da legislação aplicável, incluindo a LGPD, você pode solicitar
            confirmação do tratamento, acesso, correção, informação sobre compartilhamento
            e, quando cabível, anonimização, bloqueio, eliminação ou revogação do
            consentimento. Para fazer uma solicitação, utilize o e-mail informado no
            início desta página.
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
