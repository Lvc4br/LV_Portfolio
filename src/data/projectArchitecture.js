export const architectureByProject = {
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
    title: "Arquitetura do núcleo financeiro",
    status: "Web/API integrada · operação pública pendente",
    note: "Representa a arquitetura documentada na main. Não implica que exista API hospedada ou serviço público operacional.",
    nodes: [
      { title: "Web React", detail: "Interface Web em TypeScript" },
      { title: "API FastAPI", detail: "Regras financeiras determinísticas" },
      { title: "PostgreSQL / Neon", detail: "Banco central e isolamento multiusuário" },
      { title: "Desktop / Mobile", detail: "Clientes futuros; ainda não homologados" },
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

  "tcc-etec": {
    title: "Estrutura do TCC",
    status: "Portal CPS em desenvolvimento · NSA 2.0 em breve",
    note: "O TCC possui dois repositórios previstos na organização. Apenas o Portal CPS Web existe e está em desenvolvimento. O repositório do NSA 2.0 ainda não existe; sua concepção está prevista para o próximo ano.",
    nodes: [
      { title: "Portal CPS Web", detail: "Componente web atualmente em desenvolvimento" },
      { title: "NSA 2.0 — Em breve", detail: "Repositório ainda não criado; sem implementação" },
      { title: "Integração futura", detail: "Prevista para depois do desenvolvimento dos dois componentes" }
    ]
  },
  "engineering-platform": {
    title: "Marcos de engenharia",
    status: "M3 aceito · M4/M5 em desenvolvimento",
    note: "Visão resumida dos marcos registrados no README. Não representa um CAD completo nem integrações operacionais concluídas.",
    nodes: [
      { title: "Pesquisa e requisitos", detail: "M1: baseline documental" },
      { title: "Fundação técnica", detail: "M2: encerrada condicionalmente" },
      { title: "M3", detail: "Aceito em 12/12/2026" },
      { title: "M4 / M5", detail: "Implementação integrada liberada" }
    ]
  },
  "collaboration-platform": {
    title: "Fundação de colaboração",
    status: "Pre-alpha",
    note: "Fluxo baseado na documentação atual. O armazenamento padrão ainda é em memória; WebSocket e sincronização em tempo real são próximos marcos.",
    nodes: [
      { title: "Editor", detail: "Integração inicial prevista com VS Code" },
      { title: "Protocolo", detail: "Envelopes versionados e validados" },
      { title: "Sessões", detail: "Ciclo de vida e papéis owner/editor/viewer" },
      { title: "API HTTP local", detail: "Interface local do servidor" },
      { title: "Persistência", detail: "Adaptadores; bootstrap PostgreSQL pendente" }
    ]
  },
  "ged-engineering-documents": {
    title: "Arquitetura proposta",
    status: "Especificação inicial",
    note: "Diagrama conceitual, não implementação disponível.",
    nodes: [
      { title: "Explorer", detail: "Interface desktop proposta" },
      { title: "Sidecar Python", detail: "Leitura e análise documental" },
      { title: "SQLite", detail: "Índice local planejado" },
      { title: "Arquivos locais", detail: "Pastas, discos e compartilhamentos" }
    ]
  },
  diagnostics: {
    title: "Arquitetura conceitual",
    status: "Documentação em evolução",
    note: "Runtime, Supervisor e Manager ainda não foram implementados.",
    nodes: [
      { title: "Aplicação", detail: "Origem dos eventos autorizados" },
      { title: "Runtime / SDK", detail: "Coleta, sanitização e correlação propostas" },
      { title: "Supervisor", detail: "Persistência e integridade propostas" },
      { title: "Manager", detail: "Consulta e gestão de evidências" }
    ]
  },

};

export function hasProjectArchitecture(projectId) {
  return Boolean(architectureByProject[projectId]);
}
