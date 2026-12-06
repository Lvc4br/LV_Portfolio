const architectureByProject = {
  "nexo-analytics": {
    title: "Fluxo de telemetria",
    status: "Arquitetura em evolução",
    note: "Visão conceitual baseada nos componentes descritos do projeto. Persistência, retenção e implantação não são representadas porque ainda precisam de validação.",
    nodes: [
      { title: "Aplicação cliente", detail: "Origem dos eventos instrumentados" },
      { title: "SDK de eventos", detail: "Coleta e encaminha os registros" },
      { title: "API FastAPI", detail: "Recebe e trata os eventos" },
      { title: "Dashboard React", detail: "Apresenta a visão analítica" },
    ],
  },
  "java-lab": {
    title: "Fluxo de execução Java",
    status: "Integração descrita no projeto",
    note: "Diagrama conceitual do fluxo documentado. A disponibilidade pública, os limites de execução e o tratamento completo de erros precisam ser verificados.",
    nodes: [
      { title: "Biblioteca web", detail: "Exercícios e enunciados" },
      { title: "Editor Java", detail: "Código preparado para envio" },
      { title: "Judge0 CE", detail: "Execução remota via API" },
      { title: "Resultado", detail: "Saída e estado da execução" },
    ],
  },
  sfi: {
    title: "Arquitetura planejada",
    status: "Stack prevista",
    note: "Representação da arquitetura planejada para o SFI, não de uma implantação validada em produção.",
    nodes: [
      { title: "Interface React", detail: "Contas, orçamento, dívidas e metas" },
      { title: "API FastAPI", detail: "Regras e serviços da aplicação" },
      { title: "PostgreSQL", detail: "Persistência de dados planejada" },
    ],
  },
  "universal-cicd": {
    title: "Pipeline de automação",
    status: "Versão experimental 0.5.0-dev",
    note: "PowerShell 7.2+ coordena o fluxo. A matriz inicial cobre 16 ecossistemas com maturidade variável; a execução exige aprovação, mas não oferece sandbox. Publicação remota e deploy ainda não estão implementados.",
    nodes: [
      { title: "Detecção", detail: "Reconhece marcadores e evidências" },
      { title: "Planejamento", detail: "Gera etapas sem executar comandos" },
      { title: "Aprovação", detail: "Execução real exige -Approve" },
      { title: "Adaptadores", detail: "Etapas específicas por ecossistema" },
      { title: "Relatório JSON", detail: "Captura saída, status e resultado" },
    ],
  },
};

export function hasProjectArchitecture(projectId) {
  return Boolean(architectureByProject[projectId]);
}

export default function ProjectArchitecture({ projectId, projectTitle }) {
  const architecture = architectureByProject[projectId];
  if (!architecture) return null;

  return (
    <section id="project-architecture" className="project-architecture" aria-label={`Diagrama de arquitetura do projeto ${projectTitle || projectId}`}>
      <div className="project-architecture__heading">
        <div>
          <span className="eyebrow">VISÃO TÉCNICA / FLUXO DO SISTEMA</span>
          <h2>{architecture.title}</h2>
        </div>
        <span className="project-architecture__status">{architecture.status}</span>
      </div>
      <ol className="project-architecture__flow">
        {architecture.nodes.map((node, index) => (
          <li className="project-architecture__node" key={node.title}>
            <span className="project-architecture__number">{String(index + 1).padStart(2, "0")}</span>
            <strong>{node.title}</strong>
            <p>{node.detail}</p>
          </li>
        ))}
      </ol>
      <p className="project-architecture__note">{architecture.note}</p>
    </section>
  );
}
