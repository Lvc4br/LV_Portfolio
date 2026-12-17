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
    title: "Arquitetura do TCC",
    status: "Tema proposto · Aprovação acadêmica pendente",
    note: "Proposta de ecossistema com NSA 2.0 e Portal CPS. Não representa integração oficial nem implantação institucional.",
    nodes: [
      { title: "NSA 2.0", detail: "Protótipo acadêmico com dados simulados" },
      { title: "Portal CPS", detail: "Protótipo web público independente" },
      { title: "Integração", detail: "Contratos de API a validar" },
      { title: "Governança", detail: "Validação acadêmica, privacidade e autorizações pendentes" }
    ]
  },
  "nsa-2": {
    title: "Protótipo NSA 2.0",
    status: "Frontend demonstrativo",
    note: "Arquitetura observada no repositório. Backend, autenticação real e banco de dados não estão implementados.",
    nodes: [
      { title: "React + Vite", detail: "Interface SPA demonstrativa" },
      { title: "AuthContext", detail: "Sessão simulada" },
      { title: "Mock data", detail: "Dados locais de demonstração" },
      { title: "sessionStorage", detail: "Estado local, não autenticação real" }
    ]
  },
  "portal-cps-web": {
    title: "Arquitetura Portal CPS",
    status: "Protótipo em desenvolvimento",
    note: "Arquitetura documentada no blueprint. Dados fictícios, API somente leitura e sem autenticação editorial.",
    nodes: [
      { title: "React + Vite", detail: "Interface pública" },
      { title: "FastAPI", detail: "API HTTP de leitura" },
      { title: "SQLAlchemy / Alembic", detail: "Acesso e evolução de dados" },
      { title: "SQLite / PostgreSQL", detail: "SQLite local; PostgreSQL configurável" }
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
