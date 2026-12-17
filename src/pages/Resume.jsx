import "../styles/resume.css";

const groups = [
  {
    title: "Programação e dados",
    items: ["Python (intermediário) e FastAPI", "Lógica de programação, SQL e PostgreSQL", "HTML5, CSS3, JavaScript e React 19 (Vite)", "Git, GitHub e GitHub Actions", "PowerShell e Figma", "Em aprendizado: Java e C#"],
  },
  {
    title: "IA, Office e suporte",
    items: ["Uso de IA em fluxos de trabalho e automações", "Excel (Power Query e Tabelas Dinâmicas), Word e PowerPoint", "Certificações Microsoft 365", "Noções de hardware e suporte técnico"],
  },
  {
    title: "Produção 3D",
    items: ["Blender: hard-surface, texturização, iluminação e renderização Cycles/Eevee", "Uso de IA para materiais e texturas"],
  },
];

const programmingProjects = [
  {
    name: "Portfólio Pessoal — React + Vite",
    detail: "Rotas, catálogo orientado a dados, testes automatizados (Vitest + Testing Library) e CI no GitHub Actions (lint, testes e build).",
    href: "https://github.com/Lvc4br/LV_Portfolio",
    link: "Código-fonte",
  },
  {
    name: "Nexo Analytics (em evolução)",
    detail: "Telemetria para aplicações web, com dashboard em React, API em Python/FastAPI e SDK de coleta de eventos, com CI no GitHub Actions.",
  },
  {
    name: "Java Lab",
    detail: "Biblioteca web para consultar, editar e executar exercícios Java no navegador, com integração à API Judge0 CE e CI no GitHub Actions.",
  },
  {
    name: "SFI — Sistema Financeiro Inteligente (em desenvolvimento)",
    detail: "Plataforma de educação e gestão financeira (contas, orçamento, dívidas, objetivos e relatórios), com stack planejada em Python/FastAPI, PostgreSQL e React.",
  },
  {
    name: "Universal CI/CD (versão de desenvolvimento)",
    detail: "Orquestrador de pipelines em PowerShell que detecta projetos e executa etapas para Python, JS/TS, Go, Rust, .NET e Java, com relatórios em JSON.",
  },
  {
    name: "Projetos da ETEC",
    detail: "Landing page Ice Cream Panda (HTML, CSS e JavaScript), UX/UI de site de pizzaria no Figma e estudos de C# (Microsoft Learn).",
  },


  {
    name: "Ecossistema Digital NSA 2.0 + Portal CPS (proposta de TCC)",
    detail: "Tema definido pela equipe; protótipos separados em desenvolvimento e aprovação formal da ETEC pendente.",
    href: "https://github.com/Lab-Tecnico-Etec/lab-central/tree/main/projetos/tcc-etec",
    link: "Proposta e arquitetura",
  },
  {
    name: "NSA 2.0 (protótipo demonstrativo)",
    detail: "Interface React/Vite com dados simulados; sem autenticação real, backend acadêmico ou integração institucional.",
    href: "https://github.com/Lvc4br/NSA-teste",
    link: "Protótipo",
  },
  {
    name: "Portal CPS Web (protótipo acadêmico)",
    detail: "Frontend React/Vite e API FastAPI com rotas públicas iniciais e conteúdo demonstrativo somente leitura; sem autenticação editorial ou integração institucional.",
    href: "https://github.com/Lab-Tecnico-Etec/Portal-CPS-Web",
    link: "Repositório",
  },
  {
    name: "Engineering Platform (em desenvolvimento)",
    detail: "Plataforma independente para engenharia e CAD; marco M3 aceito, com M4/M5 em implementação e integrações reais ainda pendentes.",
    href: "https://github.com/Lvc4br/engineering-platform",
    link: "Repositório e relatórios",
  },
  {
    name: "Collaboration Platform (pre-alpha)",
    detail: "Fundação de colaboração em código com protocolo versionado, sessões, API HTTP local e adaptadores de persistência; WebSocket e sincronização em tempo real ainda pendentes.",
    href: "https://github.com/Lvc4br/collaboration-platform",
    link: "Repositório",
  },
  {
    name: "GED — Gerenciador de Engenharia e Documentos (especificação)",
    detail: "Projeto de aplicativo desktop Windows, local-first, ainda na fase de especificação; executável não implementado.",
    href: "https://github.com/Lvc4br/Gerenciador-de-dados",
    link: "Especificação",
  },
  {
    name: "Diagnostics (arquitetura conceitual)",
    detail: "Conceito de observabilidade técnica passiva; Runtime, Supervisor e Manager ainda não implementados.",
    href: "https://github.com/Lvc4br/Diagnostics",
    link: "Documentação",
  },
  {
    name: "Estufa Inteligente — Lab Técnico ETEC (colaborativo)",
    detail: "Protótipo educacional de monitoramento e irrigação automatizada com Arduino UNO, documentado em repositório coletivo.",
    href: "https://github.com/Lab-Tecnico-Etec/Estufa-Inteligente",
    link: "Projeto coletivo",
  },

];

const visualProjects = [
  "Assets hard-surface realistas: ATEM Mini Pro, Playdate Console e Coca-Cola Bottle.",
  "Planetary Scene: ambiente sci-fi completo.",
  "Laser Interaction Study: animação técnica com laser e iluminação volumétrica.",
];

export default function Resume() {
  return (
    <div className="resume-page section">
      <div className="container resume-page__container">
        <header className="resume-page__header">
          <p className="eyebrow">Currículo · Perfil profissional</p>
          <div className="resume-page__heading">
            <div>
              <h1 className="section-title">Luca Toniolo</h1>
              <p className="resume-page__role">Desenvolvimento de Sistemas | Python | Inteligência Artificial | Produção 3D</p>
            </div>
            <button className="button button--solid resume-page__print" type="button" onClick={() => window.print()}>
              Baixar currículo em PDF ↗
            </button>
          </div>
          <p className="resume-page__muted">O botão abre a janela de impressão do navegador. Selecione “Salvar como PDF” para gerar uma cópia do currículo.</p>
          <p className="resume-page__contact">São Paulo – SP · (11) 95968-5911 · <a href="mailto:lucatoniolo.br@gmail.com">lucatoniolo.br@gmail.com</a></p>
          <div className="resume-page__links">
            <a href="https://linkedin.com/in/luca-toniolo" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href="https://github.com/Lvc4br" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="https://luca-toniolo.vercel.app/" target="_blank" rel="noreferrer">Portfólio ↗</a>
            <a href="https://behance.net/Toniolo_Luca" target="_blank" rel="noreferrer">Behance ↗</a>
            <a href="https://artstation.com/lvc4br" target="_blank" rel="noreferrer">ArtStation ↗</a>
            <a href="https://therookies.co/u/Lvc4br" target="_blank" rel="noreferrer">The Rookies ↗</a>
          </div>
        </header>

        <section className="resume-page__section">
          <h2>Objetivo profissional</h2>
          <p>Busco oportunidade profissional em desenvolvimento de sistemas, automação e IA aplicada, integrando programação e computação gráfica 3D/Technical Art. Atualmente atuo como Aprendiz de Desenvolvimento de Sistemas na EGT Engenharia, desenvolvendo soluções em Python para automatizar tarefas e gerenciar dados. Tenho conhecimentos em Python, SQL/PostgreSQL, desenvolvimento web e Blender, além de projetos próprios em software e visualização 3D.</p>
        </section>

        <section className="resume-page__section">
          <h2>Experiência profissional</h2>
          <h3>Aprendiz de Desenvolvimento de Sistemas — EGT Engenharia LTDA</h3>
          <p className="resume-page__muted">São Paulo/SP · nov/2026 – atual</p>
          <p>Desenvolvimento de softwares em Python para automatizar tarefas e gerenciar dados, com foco em eficiência e alinhados à NBR ISO 9001 (gestão da qualidade), com apoio de IA. Contrato de aprendizagem até dez/2027.</p>
        </section>

        <section className="resume-page__section">
          <h2>Habilidades técnicas</h2>
          <div className="resume-page__skills">
            {groups.map((group) => (
              <div className="resume-page__skill" key={group.title}>
                <h3>{group.title}</h3>
                <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section className="resume-page__section">
          <h2>Projetos de programação</h2>
          <div className="resume-page__projects">
            {programmingProjects.map((project) => (
              <article className="resume-page__project" key={project.name}>
                <h3>{project.name}</h3>
                <p>{project.detail}</p>
                {project.href && <a href={project.href} target="_blank" rel="noreferrer">{project.link} ↗</a>}
              </article>
            ))}
          </div>
        </section>

        <section className="resume-page__section">
          <h2>Projetos 3D (Blender)</h2>
          <ul>{visualProjects.map((item) => <li key={item}>{item}</li>)}</ul>
          <p>Em desenvolvimento: Coliseu de Roma (recriação histórica) e coleção de joias “Constelação Floral” (concept art).</p>
          <div className="resume-page__links">
            <a href="https://artstation.com/lvc4br" target="_blank" rel="noreferrer">Ver trabalhos no ArtStation ↗</a>
            <a href="https://behance.net/Toniolo_Luca" target="_blank" rel="noreferrer">Ver trabalhos no Behance ↗</a>
          </div>
        </section>

        <section className="resume-page__section">
          <h2>Formação acadêmica</h2>
          <h3>Técnico em Desenvolvimento de Sistemas — Etec de Itaquera</h3>
          <p className="resume-page__muted">São Paulo/SP · Em andamento (conclusão prevista: 2027)</p>
          <h3>Técnico em Desenvolvimento de Sistemas (Novo Ensino Médio Integrado) — E.E. Prof. Francisco de Assis Pires Corrêa</h3>
          <p className="resume-page__muted">São Paulo/SP · Concluído em 2025</p>
        </section>

        <section className="resume-page__section">
          <h2>Idiomas</h2>
          <p>Português (nativo) · Inglês (B2) · Italiano (A2)</p>
        </section>
      </div>
    </div>
  );
}
