import atemImage from "../assets/atem-mini-pro/atem_mini_pro.webp";
import atemAngleTwo from "../assets/atem-mini-pro/angle-02.webp";
import atemAngleThree from "../assets/atem-mini-pro/angle-03.webp";
import atemTopView from "../assets/atem-mini-pro/top-view.webp";
import atemRearPorts from "../assets/atem-mini-pro/rear-ports.webp";
import handheldImage from "../assets/playdate-console/Front.webp";
import handheldBack from "../assets/playdate-console/back.webp";
import handheldCenter from "../assets/playdate-console/center.webp";
import handheldLeft from "../assets/playdate-console/left.webp";
import handheldUp from "../assets/playdate-console/up.webp";
import iceCreamImage from "../assets/ice-cream-panda/pw_project (1).webp";
import iceCreamModal from "../assets/ice-cream-panda/Modal.webp";
import cocaColaDark from "../assets/coca-cola/bottle-render-dark.webp";
import cocaColaWarm from "../assets/coca-cola/bottle-render-warm.webp";
import planetMaterial from "../assets/planet/material-study.webp";
import planetCloseup from "../assets/planet/planet-closeup.webp";
import planetOrbitClose from "../assets/planet/planet-orbit-close.webp";
import planetMoonWide from "../assets/planet/planet-and-moon-wide.webp";
import planetMoonTall from "../assets/planet/planet-and-moon-tall.webp";
import planetarySystem from "../assets/planet/planetary-system.webp";
import planetMoonDark from "../assets/planet/planet-and-moon-dark.webp";
import planetWireframe from "../assets/planet/wireframe-study.webp";
import laserCube from "../assets/laser/laser-cube-study.webp";
import laserImpact from "../assets/laser/laser-impact-closeup.webp";
import laserForms from "../assets/laser/laser-multiple-forms.webp";
import laserBeam from "../assets/laser/laser-beam-detail.webp";

import colosseumPlan from "../assets/colosseum/01-plano-geral.webp";
import colosseumFacade from "../assets/colosseum/02-elevacao-fachada.webp";
import colosseumSection from "../assets/colosseum/03-corte-geral.webp";
import colosseumDetail from "../assets/colosseum/04-elevacao-corte-detalhe.webp";
import colosseumGround from "../assets/colosseum/05-nivel-solo.webp";
import colosseumGroundFloor from "../assets/colosseum/06-terreo.webp";
import colosseumLevelOne from "../assets/colosseum/07-chegada-1-andar.webp";
import colosseumFirstFloor from "../assets/colosseum/08-primeiro-andar.webp";
import colosseumLevelTwo from "../assets/colosseum/09-chegada-2-andar.webp";
import colosseumSecond from "../assets/colosseum/10-segundo-andar.webp";
import colosseumThird from "../assets/colosseum/11-terceiro-andar.webp";
import colosseumAxonometric from "../assets/colosseum/12-conjunto-axonometrico.webp";

import jewelryBoard from "../assets/jewelry/constelacao-floral-board.webp";
import jewelryMoodboardOne from "../assets/jewelry/moodboard-1.webp";
import jewelryMoodboardTwo from "../assets/jewelry/moodboard-2.webp";
import jewelryMoodboardThree from "../assets/jewelry/moodboard-3.webp";
import javaCover from "../assets/java/etec-java-cover.jpg";

export const projectStatusOrder = {
  Complete: 1,
  "In progress": 2,
  Planned: 3,
  Archive: 4,
  Unspecified: 5,
};

export const projectTierOrder = {
  flagship: 1,
  tool: 2,
  study: 3,
};

export function sortProjects(projectList) {
  return [...projectList].sort((a, b) => {
    const tierDifference =
      (projectTierOrder[a.portfolioTier] ?? 99) -
      (projectTierOrder[b.portfolioTier] ?? 99);

    if (tierDifference !== 0) return tierDifference;

    return (
      (projectStatusOrder[a.status] ?? 99) -
      (projectStatusOrder[b.status] ?? 99)
    );
  });
}

export const projects = [
  {
    id: "atem-mini-pro",
    portfolioTier: "study",
    number: "01",
    title: "ATEM Mini Pro",
    category: "3D",
    area: "3d",
    disciplines: ["product-visualization"],
    specialties: ["product-visualization"],
    status: "Complete",
    tools: ["Blender"],
    description:
      "A product visualization study focused on industrial form, material clarity, and disciplined composition for a real hardware object.",
    image: atemImage,
    imageAlt: "3D render of an ATEM Mini Pro video switcher",
    gallery: [
      { src: atemImage, alt: "Three-quarter render of an ATEM Mini Pro video switcher", kind: "render" },
      { src: atemAngleTwo, alt: "Alternative angled render of the ATEM Mini Pro", kind: "render" },
      { src: atemAngleThree, alt: "Low-angle render of the ATEM Mini Pro", kind: "render" },
      { src: atemTopView, alt: "Top view of the ATEM Mini Pro controls", kind: "render" },
      { src: atemRearPorts, alt: "Rear ports and connections on the ATEM Mini Pro", kind: "render" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "Re-create the ATEM Mini Pro as a clear product visualization. The portfolio documents the exterior form and visible controls and connections; it does not claim manufacturing tolerances or a production-ready CAD model.",
      },
      {
        title: "3D process and decisions",
        description:
          "The model is presented with a restrained dark housing, contrasting buttons, and soft studio lighting. Camera choices balance a three-quarter product view with direct evidence of the top controls and rear I/O, so the silhouette and functional layout remain legible.",
      },
      {
        title: "Verifiable result",
        description:
          "The gallery contains five views: the main product angle, two alternate angles, a top view of the controls, and a rear view of the connections. Together they document both the overall form and details hidden from a single hero render.",
      },
    ],
  },
  {
    id: "handheld-console",
    portfolioTier: "study",
    number: "02",
    title: "Playdate Console",
    category: "3D",
    area: "3d",
    disciplines: ["product-visualization","animation"],
    specialties: ["product-visualization","animation"],
    status: "Complete",
    modelUrl: `${import.meta.env.BASE_URL}models/inbox/gameboy.glb`,
    tools: ["Blender"],
    description:
      "A compact crank-powered handheld console concept, presented through a set of product renders that highlight its yellow enclosure, controls, screen, and distinctive silhouette.",
    image: handheldImage,
    imageAlt: "Front view of a yellow crank-powered handheld console",
    video: {
      src: "videos/playdate-360.mp4",
      title: "Playdate 360-degree render",
    },
    gallery: [
      { src: handheldImage, alt: "Front view of the yellow handheld console", kind: "render" },
      { src: handheldBack, alt: "Back panel of the handheld console", kind: "render" },
      { src: handheldCenter, alt: "Three-quarter view of the handheld console", kind: "render" },
      { src: handheldLeft, alt: "Side view of the handheld console", kind: "render" },
      { src: handheldUp, alt: "Front detail of the handheld console screen and controls", kind: "render" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "Develop a compact crank-powered handheld console concept and present it through clear product views that communicate its proportions, controls, and screen.",
      },
      {
        title: "Visual direction",
        description:
          "The composition uses contrast, material separation, and a strong silhouette to communicate a confident product language. The final image aims to feel tactile, intentional, and commercially polished.",
      },
      {
        title: "What this project shows",
        description:
          "This render demonstrates the ability to transform an idea into a coherent 3D product concept using Blender, lighting, and thoughtful presentation choices.",
      },
    ],
  },
  {
    id: "colosseum",
    portfolioTier: "study",
    number: "03",
    title: "Colosseum",
    category: "3D",
    area: "3d",
    disciplines: ["architectural-research","technical-visualization"],
    specialties: ["technical-visualization"],
    status: "In progress",
    tools: ["Blender", "Architecture study", "Historical references"],
    description:
      "A historically grounded 3D reconstruction study of the Colosseum, developed from architectural plans and archaeological references to understand its geometry, circulation system, and vertical organization. The project is treated as a research-based modeling process grounded in evidence, not as a final historical restoration.",
    image: colosseumPlan,
    imageAlt: "Colosseum plan-by-level study and architectural reconstruction sheets",
    galleryLabel: "Historical reference",
    galleryNotice:
      "The 3D reconstruction is still in progress. This gallery contains source plates used for research; it does not show the current model.",
    gallery: [
      { src: colosseumPlan, alt: "General plan by levels of the Colosseum", kind: "reference" },
      { src: colosseumFacade, alt: "Main elevation and façade study of the Colosseum", kind: "reference" },
      { src: colosseumSection, alt: "General cross-section of the Colosseum", kind: "reference" },
      { src: colosseumDetail, alt: "Detailed elevation and cross-section of the façade", kind: "reference" },
      { src: colosseumGround, alt: "Ground level reconstruction study", kind: "reference" },
      { src: colosseumGroundFloor, alt: "Ground floor plan and circulation analysis", kind: "reference" },
      { src: colosseumLevelOne, alt: "First access level analysis", kind: "reference" },
      { src: colosseumFirstFloor, alt: "First floor reconstruction study", kind: "reference" },
      { src: colosseumLevelTwo, alt: "Second-floor access and arrival study", kind: "reference" },
      { src: colosseumSecond, alt: "Second floor architectural study", kind: "reference" },
      { src: colosseumThird, alt: "Third floor reconstruction study", kind: "reference" },
      { src: colosseumAxonometric, alt: "Axonometric view of the Colosseum ensemble", kind: "reference" },
    ],
    visualLabel: "Research in progress",
    visual: "visual--colosseum",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "The goal is to reconstruct the Colosseum digitally through a careful reading of its footprint, seating distribution, circulation paths, and vertical sequencing, using architectural reference plates and historical analysis to guide the work.",
      },
      {
        title: "Method and sources",
        description:
          "The project is built from a set of architectural plates showing the general plan by levels, facade elevations, sectional cuts, access routes, and axonometric studies. These references were used to decode the elliptical geometry, concentric seating rings, service circulation, and layered organization of the amphitheatre.",
      },
      {
        title: "Production and interpretation",
        description:
          "The 3D reconstruction is under construction. The architectural plates guide the modeling of the elliptical form, seating rings, circulation, and vertical levels; interpretations will be identified as the model develops.",
      },
      {
        title: "Evidence in the project",
        description:
          "The current gallery contains 12 historical reference plates covering plans, elevations, sections, circulation, and an axonometric view. They document the research stage; the axonometric image is a source reference, not a render of the model. The 3D result will be added as the reconstruction progresses.",
      },
      {
        title: "What this project shows",
        description:
          "At this stage, the published work shows the reference gathering and architectural analysis behind the project. The modeling is still in progress, so the finished 3D structure is not presented yet.",
      },
    ],
  },
  {
    id: "jewelry",
    portfolioTier: "study",
    number: "04",
    title: "Constelação Floral",
    category: "3D",
    area: "3d",
    disciplines: ["concept-design"],
    specialties: [],
    status: "In progress",
    tools: ["Blender", "Concept design", "AI-assisted briefing"],
    description:
      "A jewelry concept developed around a floral ring trilogy inspired by the progression of love: Namoro, Noivado and Casamento. The project uses moodboards, design references, and a structured concept presentation to connect emotional storytelling with material decisions, form language, and luxury-oriented composition.",
    image: jewelryBoard,
    imageAlt: "Constelação Floral jewelry concept board with moodboards and design references",
    gallery: [
      { src: jewelryBoard, alt: "Constelação Floral concept board", kind: "concept" },
      { src: jewelryMoodboardOne, alt: "Jewelry moodboard with concept references", kind: "concept" },
      { src: jewelryMoodboardTwo, alt: "Second jewelry moodboard with material references", kind: "concept" },
      { src: jewelryMoodboardThree, alt: "Third jewelry moodboard with design references", kind: "concept" },
    ],
    visualLabel: "Concept in progress",
    visual: "visual--jewelry",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "Translate a romantic narrative into a luxury jewelry concept where the metaphor of a star becoming a flower becomes a symbolic progression toward long-term commitment, expressed through organic forms, materials, and refined composition.",
      },
      {
        title: "Concept and visual direction",
        description:
          "The collection is structured in three stages: Namoro, Noivado and Casamento. Each ring combines floral stems, star-like sparkle, and sculptural balance to represent emotional growth, while materials such as rose gold, white gold, morganite, and diamonds reinforce the sense of elegance and symbolism.",
      },
      {
        title: "Research and production process",
        description:
          "The concept was developed from reference images, visual moodboards, and a briefing workflow that helped organize the form language, composition, and material story before final refinement. This kept the project honest and structured: more like a design development process than a purely decorative presentation.",
      },
      {
        title: "Project evidence",
        description:
          "The work combines the central concept board with supporting references, moodboards, and design studies that show the evolution of the collection's storytelling. The project remains in progress, but the narrative and design direction are already clearly defined.",
      },
      {
        title: "Current scope",
        description:
          "This is a concept-stage jewelry project, not a finalized production set. The design language is coherent and documented, but the collection still requires further material refinement, final renders, and a more complete manufacturing-oriented validation process.",
      },
    ],
  },
  {
    id: "coca-cola-bottle",
    portfolioTier: "study",
    number: "05",
    title: "Coca-Cola Bottle",
    category: "3D",
    area: "3d",
    disciplines: ["product-visualization","materials","lighting"],
    specialties: ["product-visualization","material-lighting"],
    status: "Complete",
    tools: ["Blender"],
    description:
      "A product-rendering study of a classic glass soda bottle, using reflections, condensation, and controlled studio lighting to emphasize the material and silhouette.",
    image: cocaColaDark,
    imageAlt: "Glass Coca-Cola bottle render against a dark studio background",
    gallery: [
      { src: cocaColaDark, alt: "Glass bottle with condensation in a dark studio scene", kind: "render" },
      { src: cocaColaWarm, alt: "Warm-lit glass bottle render with reflective droplets", kind: "render" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "Create a focused product visualization that communicates the shape and glass material of a bottled soft drink through a restrained studio composition.",
      },
      {
        title: "Visual direction",
        description:
          "Dark backgrounds, controlled highlights, and condensation details bring attention to the bottle surface while creating two distinct lighting moods.",
      },
    ],
  },
  {
    id: "planetary-scene",
    portfolioTier: "study",
    number: "06",
    title: "Planetary Scene",
    category: "3D",
    area: "3d",
    disciplines: ["materials","lighting","composition"],
    specialties: ["material-lighting","wireframe-topology"],
    status: "Complete",
    tools: ["Blender"],
    description:
      "A collection of planetary scene renders exploring scale, atmospheric lighting, surface detail, and composition, accompanied by a wireframe study of the scene.",
    image: planetarySystem,
    imageAlt: "Planet and smaller moon composed against a dark space background",
    gallery: [
      { src: planetarySystem, alt: "Planetary system composition with a large planet and smaller moon", kind: "render" },
      { src: planetMoonWide, alt: "Wide view of a planet and its moon in space", kind: "render" },
      { src: planetMoonTall, alt: "Tall composition of a planet and moon", kind: "render" },
      { src: planetMoonDark, alt: "Dark planetary composition with a backlit moon", kind: "render" },
      { src: planetCloseup, alt: "Close view of a textured planet in shadow", kind: "render" },
      { src: planetOrbitClose, alt: "Close planetary view with a nearby orbiting body", kind: "render" },
      { src: planetMaterial, alt: "Abstract gray planetary material and sphere study", kind: "material" },
      { src: planetWireframe, alt: "Orange wireframe sphere study against a black background", kind: "wireframe" },
    ],
    visual: "visual--colosseum",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "Explore planetary forms and their relationship to light, scale, and negative space across a series of scene compositions.",
      },
      {
        title: "Process and presentation",
        description:
          "The collection brings together finished space scenes, close-up studies, a material exploration, and a wireframe view to show both the rendered result and the underlying form.",
      },
    ],
  },
  {
    id: "laser-study",
    portfolioTier: "study",
    number: "07",
    title: "Laser Interaction Study",
    category: "3D",
    area: "3d",
    disciplines: ["lighting","animation","composition"],
    specialties: ["material-lighting","animation"],
    status: "Complete",
    tools: ["Blender"],
    description:
      "A set of studio renders studying a bright laser beam as it meets and passes through simple geometric forms, with emphasis on glow, sparks, and dramatic lighting.",
    image: laserCube,
    imageAlt: "Glowing laser beam striking a geometric block in a studio scene",
    video: {
      src: "videos/laser-study.mp4",
      title: "Laser animation render",
    },
    gallery: [
      { src: laserCube, alt: "Laser beam striking a geometric block", kind: "render" },
      { src: laserImpact, alt: "Close-up of sparks at the laser impact point", kind: "render" },
      { src: laserForms, alt: "Laser beam passing through multiple geometric forms", kind: "render" },
      { src: laserBeam, alt: "Close detail of a bright laser beam", kind: "render" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "Study how a concentrated light source can become the focal point of a minimal scene through glow, sparks, and interaction with geometric surfaces.",
      },
      {
        title: "Visual direction",
        description:
          "The images move between a wider composition and close details, balancing the bright beam against restrained studio backgrounds and simple forms.",
      },
    ],
  },
  {
    id: "ice-cream-panda",
    portfolioTier: "study",
    number: "08",
    title: "Ice Cream Panda",
    category: "Code",
    area: "code",
    status: "Complete",
    tools: ["HTML", "JavaScript", "CSS"],
    description:
      "A responsive storefront-style landing page for a fictional ice cream brand, designed to communicate product identity, visual hierarchy, and a polished commercial experience.",
    image: iceCreamImage,
    imageAlt: "Ice Cream Panda website screenshot",
    sourceNotice:
      "The currently linked group repository documents a separate project named Sorveteria. The source link is withheld until the correct Ice Cream Panda repository is verified.",
    gallery: [
      { src: iceCreamImage, alt: "Ice Cream Panda website screenshot", kind: "screenshot" },
      { src: iceCreamModal, alt: "Ice Cream Panda project modal design", kind: "interface" },
    ],
    visual: "visual--code",
    caseStudy: [
      {
        title: "Project objective",
        description:
          "Create a responsive storefront-style landing page with a memorable visual identity, strong hierarchy, and a smooth user journey for a fictional brand in the food and lifestyle space.",
      },
      {
        title: "What I designed and built",
        description:
          "The project focuses on product storytelling, accessible content structure, and a clean front-end layout that feels light, friendly, and easy to explore on mobile and desktop.",
      },
      {
        title: "Implementation choices",
        description:
          "The interface is built with semantic HTML, lightweight JavaScript interactions, and CSS-driven styling to deliver a polished visual rhythm, readable content, and consistent layout behavior.",
      },
      {
        title: "Academic context",
        description:
          "This project was developed as part of ETEC web programming coursework with Bianca and Fred. The group repository README identifies the team and links to the project files.",
      },
      {
        title: "Current scope",
        description:
          "This is a complete front-end concept and not a full e-commerce system. It demonstrates interface quality, responsive thinking, and the ability to translate a commercial idea into a clean, consistent web experience.",
      },
    ],
  },
  {
    id: "pizzeria-site",
    portfolioTier: "study",
    number: "09",
    title: "Pizzeria Website",
    category: "Web / UX/UI",
    area: "code",
    status: "In progress",
    tools: ["Figma", "HTML", "CSS", "JavaScript"],
    description:
      "An ETEC project for a fictional neighborhood pizzeria. The current stage includes the brief, information architecture, six page wireframes in desktop and mobile sizes (12 frames total), and a reusable Figma component library. This is not a working ordering system yet; the next step is to turn the validated UX decisions into a responsive front-end implementation and, later, add database-backed flow.",
    prototypeFile: "pizzeria-wireframes.html",
    visualLabel: "Pizzeria · UX/UI",
    visual: "visual--code",
    caseStudy: [
      {
        title: "Goal and user flow",
        description:
          "Help customers discover a pizza and understand how to order, while keeping dine-in reservations separate from delivery and pickup. The clickable prototype covers Home, Menu, Product, My Order, About, and Locations.",
      },
      {
        title: "Wireframes and responsive decisions",
        description:
          "Each of the six pages has a desktop frame at 1440 px and a mobile frame at 390 px, for 12 wireframes total. The mobile mode uses a compact menu and sticky order action; the menu keeps filters touch-scrollable, while product and order screens separate choices and totals into readable steps.",
      },
      {
        title: "Technical and scope decisions",
        description:
          "The wireframes use shared layout patterns and a reusable component library to make page structure consistent. Prices, addresses, contact information, and order actions are explicitly placeholders: this is an interactive low-fidelity UX prototype, not a connected ordering system.",
      },
      {
        title: "Verifiable deliverables and next step",
        description:
          "The preview lets visitors switch among all six page flows and compare desktop with mobile layouts. The next measurable step is to replace placeholders with validated brand and business content, then implement and test the responsive front end before integrating real order data.",
      },
    ],
  },
  {
    id: "java-fundamentals-etec",
    portfolioTier: "study",
    number: "11",
    title: "Java Fundamentals (ETEC)",
    category: "Java / Console",
    area: "code",
    status: "Archive",
    tools: ["Java", "Scanner", "Conditionals"],
    image: javaCover,
    imageAlt: "Close-up photograph of syntax-highlighted code on a computer screen.",
    galleryLabel: "Cover image",
    description:
      "An academic archive of Java console exercises from the ETEC technical course, covering input and output, arithmetic, and decision-making. Lists D and F are challenges solved using only if statements.",
    repositoryUrl:
      "https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas",
    repositoryLabel: "View Java repository",
    codeSample: {
      title: "A1.java / arithmetic mean",
      language: "Java",
      note: "Original excerpt from the ETEC repository. This source is displayed for inspection; it is not executed in the browser playground.",
      code: `import java.util.Scanner;

public class A1 {
    public static void main(String[] args) {
        double num1, num2, num3, num4, mNum;
        Scanner leia = new Scanner(System.in);

        System.out.println("escreva a primeira nota;");
        num1 = leia.nextDouble();
        System.out.println("escreva a segunda nota;");
        num2 = leia.nextDouble();
        System.out.println("escreva a terceira nota;");
        num3 = leia.nextDouble();
        System.out.println("escreva a quarta nota;");
        num4 = leia.nextDouble();

        mNum = (num1 + num2 + num3 + num4) / 4;

        System.out.println("O resultado da sua conta é " + mNum + ";");
    }
}`,
    },
    visualLabel: "JAVA / FUNDAMENTALS",
    visual: "visual--code",
    caseStudy: [
      {
        title: "Repository scope",
        description:
          "This repository collects individual console exercises grouped by assignment lists. It is an academic learning archive rather than a single standalone application.",
      },
      {
        title: "Programming foundations",
        description:
          "The exercises practice console input with Scanner, variables, arithmetic calculations, formatted output, and basic Java program structure.",
      },
      {
        title: "If-only challenges",
        description:
          "Lists D and F are challenges solved using only if statements, practicing decisions based on comparisons and input values.",
      },
      {
        title: "Learning progression",
        description:
          "Together, the exercises document progress in procedural Java and applying programming logic to small, well-defined problems during the ETEC course.",
      },
    ],
  },
  {
    id: "tcc-etec",
    portfolioTier: "flagship",
    number: "10",
    title: "Ecossistema Digital NSA 2.0 + Portal CPS",
    category: "Code",
    area: "code",
    status: "Planned",
    tools: ["React", "Vite", "JavaScript", "FastAPI"],
    repositoryUrl: "https://github.com/Lab-Tecnico-Etec/lab-central/tree/main/projetos/tcc-etec",
    repositoryLabel: "Ver proposta e arquitetura do TCC",
    description: "Proposta de TCC definida pela equipe para dois produtos complementares: NSA 2.0 e Portal CPS. Há protótipos separados em desenvolvimento; aprovação formal, orientação, calendário e recorte final dependem da ETEC.",
    visualLabel: "Proposta acadêmica · Protótipos",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Projetar um ecossistema com NSA 2.0 para gestão e acompanhamento escolar e Portal CPS para descoberta pública, projetos, portfólios, eventos e oportunidades, mantendo dados privados e conteúdo público separados." },
      { title: "Estado acadêmico", description: "O tema foi definido pela equipe como proposta de TCC. Aprovação formal da ETEC, orientação, calendário e escopo final ainda não estão confirmados." },
      { title: "Protótipos existentes", description: "O NSA 2.0 possui um protótipo React/Vite com dados simulados. O Portal CPS tem um repositório independente com frontend React/Vite e backend FastAPI, rotas públicas iniciais e conteúdo demonstrativo somente leitura." },
      { title: "Limites e governança", description: "Não há integração oficial com sistemas do Centro Paula Souza, autenticação institucional ou uso autorizado de dados reais. A entrega acadêmica deve ser delimitada com o orientador e usar dados fictícios ou autorizados." }
    ],
  },

  {
    id: "nexo-analytics",
    portfolioTier: "flagship",
    number: "12",
    title: "Nexo Analytics",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["React", "Python", "FastAPI", "GitHub Actions"],
    repositoryUrl: "https://github.com/Lvc4br/nexo-analytics",
    repositoryLabel: "Ver repositório no GitHub",
    description: "Projeto em evolução de telemetria para aplicações web, com dashboard em React, API em Python/FastAPI e SDK de coleta de eventos, com integração contínua no GitHub Actions.",
    visualLabel: "React · FastAPI · Telemetria",
    visual: "visual--tool",
  },
  {
    id: "java-lab",
    portfolioTier: "tool",
    number: "13",
    title: "Java Lab",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["Java", "Judge0 CE", "GitHub Actions"],
    repositoryUrl: "https://github.com/Lvc4br/Java-Lab",
    repositoryLabel: "Ver projeto e código no GitHub",
    description: "Biblioteca web para consultar, editar e executar exercícios Java diretamente no navegador, integrada à API Judge0 CE e com CI no GitHub Actions.",
    visualLabel: "Java · Execução no navegador",
    visual: "visual--tool",
  },
  {
    id: "sfi",
    portfolioTier: "flagship",
    number: "14",
    title: "SFI — Sistema Financeiro Inteligente",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["Python", "FastAPI", "PostgreSQL", "React"],
    repositoryUrl: "https://github.com/Lvc4br/SFI",
    repositoryLabel: "Ver projeto e código no GitHub",
    description: "Plataforma Web/API em evolução para educação e gestão financeira. A main já reúne contas, movimentações, saldos, orçamentos, transferências, recorrências, cartões, importações CSV/OFX com revisão humana e ingestão fiscal XML com revisão humana; ainda não está pronta para beta público ou produção.",
    visualLabel: "Finanças · Plataforma em desenvolvimento",
    visual: "visual--tool",
  },
  {
    id: "universal-cicd",
    portfolioTier: "tool",
    number: "15",
    title: "Universal CI/CD",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["PowerShell 7.2+", "GitHub Actions", "JSON"],
    description: "Orquestrador modular de CI/CD multiplataforma em PowerShell 7.2+, versão 0.5.0-dev. Detecta projetos, gera planos sem executar comandos, exige aprovação explícita para execução e produz relatórios JSON. A maturidade dos adaptadores varia por ecossistema.",
    repositoryUrl: "https://github.com/Lvc4br/Especifica-o-Universal-CI-CD-",
    repositoryLabel: "Ver repositório no GitHub",
    codeSample: {
      title: "cicd.ps1 / execução com aprovação",
      language: "PowerShell",
      note: "Trecho do script principal do repositório. Sem a opção -Approve, o executor permanece em modo de simulação; este código é exibido para inspeção e não é executado no navegador.",
      code: `function Invoke-Run {
    $config = Get-CicdConfig -Path $script:ConfigPath
    $execution = Invoke-CicdPipeline -ProjectRoot $script:ProjectRoot -Config $config -Approve:$Approve -TimeoutSeconds $TimeoutSeconds

    if (-not $execution.approved) {
        Write-CicdLog -Level WARN -Message "Modo de simulação: nenhuma etapa foi executada. Use -Approve após revisar o plano."
        foreach ($result in $execution.results) {
            Write-Host ("  [{0}] {1}" -f $result.status, $result.name)
        }
        return
    }

    foreach ($result in $execution.results) {
        Write-Host ("  [{0}] {1} — {2}" -f $result.status, $result.name, $result.summary)
    }
    Write-Host "Relatório: $($execution.reportPath)"
}`,
    },
    visualLabel: "PowerShell · Pipelines",
    visual: "visual--tool",
  },


  {
    id: "nsa-2",
    portfolioTier: "study",
    number: "21",
    title: "NSA 2.0 — Protótipo Acadêmico",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["React", "Vite", "JavaScript", "sessionStorage"],
    repositoryUrl: "https://github.com/Lvc4br/NSA-teste",
    repositoryLabel: "Ver protótipo e código no GitHub",
    description: "Protótipo demonstrativo de interface acadêmica com navegação SPA, layout compartilhado, alternância de perfis simulados e dados locais. Não possui autenticação real, backend acadêmico ou integração institucional.",
    visualLabel: "React · Protótipo com dados simulados",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Explorar a experiência de uma plataforma de gestão e acompanhamento escolar como parte da proposta acadêmica do ecossistema NSA 2.0 + Portal CPS." },
      { title: "O que está implementado", description: "O repositório registra telas demonstrativas, navegação SPA, layout compartilhado e alternância de perfis simulados, com dados mantidos em objetos locais." },
      { title: "Limites de segurança", description: "A sessão é simulada com estado local e sessionStorage. Não há autenticação real, backend, banco de dados, autorização no servidor nem persistência de notas e frequência. Não utilizar dados reais de estudantes." },
      { title: "Contexto acadêmico", description: "É uma base experimental de interface para uma proposta de TCC ainda dependente de aprovação formal, orientação e definição do escopo final pela ETEC." }
    ]
  },
  {
    id: "portal-cps-web",
    portfolioTier: "flagship",
    number: "22",
    title: "Portal CPS Web",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["React", "Vite", "JavaScript", "CSS", "FastAPI", "SQLAlchemy", "Alembic"],
    repositoryUrl: "https://github.com/Lab-Tecnico-Etec/Portal-CPS-Web",
    repositoryLabel: "Ver implementação no GitHub",
    description: "Protótipo acadêmico independente de portal público para descoberta e apresentação de projetos, unidades, eventos e oportunidades. O repositório já reúne frontend React/Vite, API FastAPI e conteúdo demonstrativo; autenticação editorial e integração institucional ainda não existem.",
    visualLabel: "React · FastAPI · Protótipo acadêmico",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Criar uma experiência web pública, responsiva e acessível para apresentar projetos, portfólios e iniciativas de inovação relacionadas ao ensino técnico." },
      { title: "Arquitetura existente", description: "O blueprint documenta frontend React/Vite/JavaScript/CSS, backend FastAPI, SQLAlchemy, Alembic e banco SQLite local com PostgreSQL configurável. O frontend consome API HTTP e não acessa o banco diretamente." },
      { title: "Estado atual", description: "O repositório registra primeiras rotas públicas para Showcase, unidades, eventos e oportunidades. Os dados atuais são fictícios/demonstrativos e a API pública é somente leitura." },
      { title: "Limites", description: "Ainda não há painel editorial, autenticação, gestão de permissões ou integração institucional. O projeto é acadêmico independente e não representa produto oficial, parceria ou aprovação do Centro Paula Souza." }
    ]
  },
  {
    id: "engineering-platform",
    portfolioTier: "flagship",
    number: "16",
    title: "Engineering Platform",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["C++", "CMake", "CAD", "Geometria computacional"],
    repositoryUrl: "https://github.com/Lvc4br/engineering-platform",
    repositoryLabel: "Ver projeto e relatórios técnicos",
    description: "Plataforma independente de engenharia em C++20, com núcleo de domínio, CAD 2D e protótipos de CAD 3D/BIM. M3 foi formalmente aceito; M4 está em desenvolvimento e M5–M12 permanecem parciais ou experimentais. Ainda não é uma ferramenta profissional pronta para produção.",
    visualLabel: "Engineering · CAD · C++",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Construir uma plataforma profissional para transformar desenhos, modelos e conhecimento técnico em projetos de engenharia, arquitetura, construção e criação digital." },
      { title: "Estado verificável", description: "O relatório consolidado de 14/12/2026 registra M3 como aceito, M4 em desenvolvimento e M5–M12 como capacidades parciais, experimentais ou contratuais. O CAD 2D já reúne geometria, snapping, histórico transacional, ferramentas de edição e viewport Qt, mas a validação do HEAD ainda está incompleta." },
      { title: "Arquitetura e decisões", description: "O projeto mantém tecnologias, kernel CAD, solver, formatos internos e stack como decisões em avaliação até que pesquisas, protótipos, licenças e validações sustentem uma escolha." },
      { title: "Limites atuais", description: "Ainda faltam build/CTest do HEAD, CI multiplataforma com logs e integração real de renderer, shell, STEP e persistência. Não declarar M4–M12 concluídos nem a plataforma pronta para uso profissional sem essas validações." }
    ]
  },
  {
    id: "collaboration-platform",
    portfolioTier: "tool",
    number: "17",
    title: "Collaboration Platform",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["TypeScript", "Node.js", "Protocolos", "API HTTP"],
    repositoryUrl: "https://github.com/Lvc4br/collaboration-platform",
    repositoryLabel: "Ver projeto e código no GitHub",
    description: "Plataforma open source de colaboração em tempo real para editores de código. Está em pre-alpha: protocolo versionado, domínio de sessões, API HTTP local e adaptadores de persistência já existem; o servidor padrão ainda usa memória.",
    visualLabel: "Developer Tools · Pre-alpha",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Criar uma alternativa multiplataforma de colaboração em código, começando pelo Visual Studio Code e mantendo o protocolo independente do editor." },
      { title: "Fundação implementada", description: "O README registra envelopes de protocolo versionados, validação em runtime, ciclo de vida de sessões, autorização owner/editor/viewer, API HTTP local e adaptadores de persistência." },
      { title: "Estado atual", description: "O projeto está em pre-alpha. O servidor padrão ainda utiliza armazenamento em memória e o bootstrap ainda não seleciona PostgreSQL." },
      { title: "Próximos marcos", description: "A próxima etapa documentada é integrar bootstrap PostgreSQL, transporte WebSocket e sincronização em tempo real. Não é apresentado como extensão pronta para marketplace." }
    ]
  },
  {
    id: "ged-engineering-documents",
    portfolioTier: "tool",
    number: "18",
    title: "GED — Gerenciador de Engenharia e Documentos",
    category: "Code",
    area: "code",
    status: "Planned",
    tools: [],
    repositoryUrl: "https://github.com/Lvc4br/Gerenciador-de-dados",
    repositoryLabel: "Ver especificação no GitHub",
    description: "Especificação de um aplicativo desktop Windows, local-first, para organizar, pesquisar, analisar e reutilizar documentos e projetos históricos de engenharia. O executável ainda não foi implementado.",
    visualLabel: "Engineering Data · Especificação",
    visual: "visual--tool",
  },
  {
    id: "diagnostics",
    portfolioTier: "tool",
    number: "19",
    title: "Diagnostics",
    category: "Code",
    area: "code",
    status: "Planned",
    tools: [],
    repositoryUrl: "https://github.com/Lvc4br/Diagnostics",
    repositoryLabel: "Ver arquitetura e documentação",
    description: "Conceito de observabilidade técnica passiva para registrar eventos, rastrear falhas e preservar evidências. Runtime, Supervisor e Manager ainda não foram implementados.",
    visualLabel: "Observability · Arquitetura conceitual",
    visual: "visual--tool",
  },
  {
    id: "estufa-inteligente",
    portfolioTier: "study",
    number: "20",
    title: "Estufa Inteligente",
    category: "Code",
    area: "code",
    status: "Complete",
    tools: ["Arduino UNO", "Arduino", "Proteus", "DHT11", "Sensor de umidade do solo"],
    repositoryUrl: "https://github.com/Lab-Tecnico-Etec/Estufa-Inteligente",
    repositoryLabel: "Ver projeto colaborativo no GitHub",
    description: "Projeto educacional colaborativo concluído do Lab Técnico ETEC: protótipo com Arduino UNO para monitorar umidade do solo e condições ambientais e acionar irrigação automaticamente. A equipe relata funcionamento satisfatório; a documentação técnica segue em consolidação.",
    visualLabel: "Protótipo concluído · Arduino · Equipe",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Desenvolver um protótipo educacional de monitoramento e irrigação automatizada, conectando sensores, microcontrolador e controle de acionamento." },
      { title: "Evidências do repositório", description: "A documentação reúne fotografias do protótipo, vídeo de demonstração, arquitetura lógica, identificação de componentes, ligações de hardware e código-fonte." },
      { title: "Colaboração e autoria", description: "Este é um projeto coletivo da organização Lab Técnico ETEC. A apresentação no portfólio identifica sua natureza colaborativa e não atribui individualmente todo o trabalho." },
      { title: "Validação e limites", description: "O catálogo central da equipe registra o projeto como concluído e o funcionamento como confirmado pela equipe. Isso não equivale a certificação ou validação independente; documentação técnica e dados quantitativos de ensaio ainda podem ser ampliados." },
      { title: "Mídia e privacidade", description: "O vídeo original foi removido da branch pública por conter vozes de terceiros. Uma versão pública sem áudio ainda está pendente de geração e verificação; por isso, o portfólio não incorpora nem promete esse vídeo." }
    ]
  },


  {
    id: "mouse-target",
    number: "23",
    portfolioTier: "study",
    title: "MouseTarget — Experimentos de interação",
    category: "Code",
    area: "code",
    status: "Complete",
    tools: ["HTML5", "CSS3", "JavaScript", "DOM"],
    repositoryUrl: "https://github.com/Lvc4br/MouseTarget",
    repositoryLabel: "Ver experimentos no GitHub",
    description: "Estudo de front-end sem framework sobre eventos de mouse, coordenadas relativas ao elemento e efeitos visuais responsivos ao cursor. Inclui cartões com destaque radial e um experimento separado de partículas; não é apresentado como biblioteca de produção.",
    visualLabel: "Estudo · Interação no navegador",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Praticar eventos de ponteiro, cálculo de coordenadas relativas e comunicação entre JavaScript e propriedades CSS." },
      { title: "Implementação", description: "A experiência principal atualiza a posição de um destaque radial dentro de cartões conforme o cursor se move. O repositório também mantém um experimento independente de partículas." },
      { title: "Escopo", description: "Exercício de fundamentos de DOM, CSS e JavaScript nativo, sem framework, processo de build ou backend." }
    ]
  },
  {
    id: "galeria-fotos",
    number: "24",
    portfolioTier: "study",
    title: "Galeria de Fotos",
    category: "Code",
    area: "code",
    status: "Complete",
    tools: ["HTML5", "CSS3", "JavaScript", "Acessibilidade"],
    demoUrl: "https://lvc4br.github.io/Galeria/",
    demoLabel: "Abrir demonstração online ↗",
    repositoryUrl: "https://github.com/Lvc4br/Galeria",
    repositoryLabel: "Ver projeto publicado e código",
    description: "Galeria responsiva desenvolvida em atividade de Programação Web, com busca, filtros por categoria, visualização ampliada, navegação por teclado e alternância de tema claro/escuro.",
    visualLabel: "Estudo acadêmico · Galeria web",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Construir uma galeria de imagens responsiva para praticar organização de conteúdo, filtros e interações acessíveis." },
      { title: "Funcionalidades documentadas", description: "O README registra 12 fotos, busca por título/categoria/descrição, filtros, modal ampliado, navegação por setas, fechamento por Escape e alternância de tema persistida no navegador." },
      { title: "Escopo", description: "Projeto acadêmico estático, sem backend ou serviço de armazenamento próprio." }
    ]
  },
  {
    id: "game-tabuada",
    number: "25",
    portfolioTier: "study",
    title: "Game da Tabuada",
    category: "Code",
    area: "code",
    status: "Complete",
    tools: ["HTML5", "CSS3", "JavaScript", "localStorage"],
    demoUrl: "https://lvc4br.github.io/Game-da-Tabuada/",
    demoLabel: "Jogar online ↗",
    repositoryUrl: "https://github.com/Lvc4br/Game-da-Tabuada",
    repositoryLabel: "Ver código no GitHub",
    description: "Jogo educativo de multiplicação desenvolvido como desafio da ETEC, com interface retrô, validação de respostas e recorde salvo localmente no navegador.",
    visualLabel: "Estudo acadêmico · Jogo web",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Transformar exercícios de multiplicação em uma experiência interativa e simples de jogar no navegador." },
      { title: "Mecânica", description: "O jogador responde às multiplicações, confere o resultado e tenta superar seu recorde. A sessão termina ao atingir o limite de erros definido no jogo." },
      { title: "Persistência", description: "O recorde é mantido no armazenamento local do navegador; não há conta, backend ou ranking online." }
    ]
  },
  {
    id: "aprendizado-escolar-2025",
    number: "26",
    portfolioTier: "study",
    title: "Aprendizado Escolar — 2025",
    category: "Code",
    area: "code",
    status: "Complete",
    tools: ["HTML5", "CSS3", "JavaScript"],
    repositoryUrl: "https://github.com/Lvc4br/Aprendizado-Escolar-2025",
    repositoryLabel: "Ver exercício no GitHub",
    description: "Exercício acadêmico de front-end que recria uma página temática de concessionária, com menu, navegação sticky e carrossel de imagens. É uma página estática de estudo, não um site oficial ou integrado a uma concessionária.",
    visualLabel: "Estudo acadêmico · Front-end",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Praticar estruturação de páginas, estilos responsivos e interações de navegação com tecnologias web nativas." },
      { title: "Implementação", description: "O repositório documenta uma página HTML com CSS e JavaScript para menu, efeito sticky e carrossel de imagens." },
      { title: "Limites", description: "Exercício estático, sem API, backend ou persistência." }
    ]
  },
  {
    id: "csharp-learning",
    number: "27",
    portfolioTier: "study",
    title: "MicroSoftLearn — Estudos de C#",
    category: "Code",
    area: "code",
    status: "In progress",
    tools: ["C#", ".NET 10", "Console"],
    repositoryUrl: "https://github.com/Lvc4br/MicroSoftLearn",
    repositoryLabel: "Ver exercícios no GitHub",
    description: "Repositório de aprendizagem de C# e fundamentos de programação. O conteúdo documentado é um aplicativo de console .NET com exemplos de tipos, variáveis, entrada/saída, data/hora e operadores.",
    visualLabel: "Estudo · C# e .NET",
    visual: "visual--tool",
    caseStudy: [
      { title: "Objetivo", description: "Registrar exercícios progressivos de C# e fundamentos da plataforma .NET." },
      { title: "Estrutura", description: "O README descreve uma solução .NET 10 com projeto de console e exemplos comentados em Program.cs." },
      { title: "Escopo", description: "Material de estudo em evolução; não é uma aplicação web ou serviço de produção." }
    ]
  },
  {
    id: "sorveteria-etec",
    number: "28",
    portfolioTier: "study",
    title: "Sorveteria — Site acadêmico",
    category: "Web / UX/UI",
    area: "code",
    status: "Archive",
    tools: ["HTML5", "CSS3", "JavaScript", "Git/GitHub"],
    repositoryUrl: "https://github.com/Lvc4br/Projetos-PW-ETEC",
    repositoryLabel: "Ver repositório e código",
    description: "Projeto colaborativo de Programação Web da ETEC: site estático para uma sorveteria, com páginas de apresentação, cardápio, feed e sobre, além de imagens de produtos versionadas no repositório. É um exercício acadêmico de front-end, não um e-commerce com pedidos persistidos.",
    image: "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/thumbnail.jpeg",
    imageAlt: "Imagem de capa versionada no projeto acadêmico Sorveteria",
    galleryLabel: "Mídia do repositório",
    galleryNotice: "As imagens abaixo são recursos de catálogo versionados no repositório. Elas demonstram a apresentação visual dos produtos, não um fluxo de compra conectado.",
    gallery: [
      { src: "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/logo_sorveteria.png", alt: "Logo da sorveteria do projeto acadêmico", kind: "brand" },
      { src: "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/Milkshake_Strawberry.png", alt: "Imagem de milkshake de morango do cardápio", kind: "product" },
      { src: "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/milkshake-chocolate.png", alt: "Imagem de milkshake de chocolate do cardápio", kind: "product" },
      { src: "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/sundae-morango.png", alt: "Imagem de sundae de morango do cardápio", kind: "product" }
    ],
    visualLabel: "Projeto acadêmico colaborativo · Site estático",
    visual: "visual--code",
    caseStudy: [
      { title: "Objetivo", description: "Desenvolver um site estático para apresentar uma sorveteria fictícia e praticar estruturação de páginas, identidade visual, organização de catálogo e interações no navegador." },
      { title: "Estrutura implementada", description: "O README do repositório documenta páginas Home, Cardápio, Feed e Sobre, com HTML, CSS, JavaScript, imagens locais e fontes versionadas." },
      { title: "Interações e mídia", description: "A documentação registra scripts de interface, filtro de produtos e modal de produto. O repositório também contém imagens de catálogo e identidade visual, utilizadas nesta apresentação." },
      { title: "Evidências, colaboração e limites", description: "É um trabalho acadêmico colaborativo. O README lista Bianca2804 e Csx-Santosz como colaboradores; a autoria de arquivos específicos deve ser confirmada pelo histórico de commits. Não há backend ou banco de dados de pedidos documentado, portanto o projeto não é apresentado como e-commerce de produção." }
    ]
  },
  {
    id: "web-portfolio-2025",
    number: "29",
    portfolioTier: "study",
    title: "Web Portfolio — 2025",
    category: "Web / Front-end",
    area: "code",
    status: "Archive",
    tools: ["HTML5", "CSS3", "JavaScript", "DOM"],
    repositoryUrl: "https://github.com/Lvc4br/Web-Portfolio-2025",
    repositoryLabel: "Explorar versão histórica no GitHub",
    description: "Versão histórica de portfólio pessoal desenvolvida com HTML, CSS e JavaScript nativos. Preservada como registro da evolução de interface e organização de projetos; não é a versão oficial atual.",
    visualLabel: "Arquivo histórico · Portfólio 2025",
    visual: "visual--tool",
    caseStudy: [
      { title: "Contexto", description: "Este repositório preserva uma etapa anterior do portfólio pessoal, construída antes da versão atual em React, Vite e Three.js." },
      { title: "Implementação documentada", description: "A estrutura registrada inclui páginas estáticas, folhas de estilo, scripts de interação e efeito de partículas, sem framework, backend ou processo de build." },
      { title: "Valor como registro de evolução", description: "O projeto permite comparar decisões antigas de navegação, apresentação e organização de conteúdo com a arquitetura atual. É apresentado como arquivo histórico, não como produto mantido." },
      { title: "Estado e limites", description: "Não há testes automatizados ou pipeline de build documentados. Links, recursos e compatibilidade atuais não são presumidos; o repositório deve ser consultado como material de referência." }
    ]
  },

];

export function getProjectById(id) {
  return projects.find((project) => project.id === id);
}
