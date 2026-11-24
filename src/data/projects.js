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
  Concluído: 1,
  "Em andamento": 2,
  Planejado: 3,
  Arquivo: 4,
};

export function sortProjects(projectList) {
  return [...projectList].sort(
    (a, b) =>
      (projectStatusOrder[a.status] ?? 99) - (projectStatusOrder[b.status] ?? 99)
  );
}

export const projects = [
  {
    id: "atem-mini-pro",
    number: "01",
    title: "ATEM Mini Pro",
    category: "3D",
    area: "3d",
    status: "Concluído",
    tools: ["Blender"],
    description:
      "Estudo de visualização de produto com foco na forma industrial, clareza dos materiais e composição precisa para um equipamento real.",
    image: atemImage,
    imageAlt: "Renderização 3D de um switcher de vídeo ATEM Mini Pro",
    gallery: [
      { src: atemImage, alt: "Renderização em três quartos de um switcher ATEM Mini Pro" },
      { src: atemAngleTwo, alt: "Vista alternativa em ângulo do ATEM Mini Pro" },
      { src: atemAngleThree, alt: "Renderização do ATEM Mini Pro em ângulo baixo" },
      { src: atemTopView, alt: "Vista superior dos controles do ATEM Mini Pro" },
      { src: atemRearPorts, alt: "Portas e conexões traseiras do ATEM Mini Pro" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "Recriar o ATEM Mini Pro como uma visualização clara de produto. O portfólio documenta a forma externa, os controles e as conexões visíveis; não se trata de um modelo CAD com tolerâncias industriais ou pronto para fabricação.",
      },
      {
        title: "Processo 3D e decisões",
        description:
          "O modelo utiliza uma carcaça escura e discreta, botões contrastantes e iluminação suave de estúdio. Os enquadramentos equilibram uma vista em três quartos com registros dos controles superiores e das conexões traseiras, mantendo a silhueta e a organização funcional legíveis.",
      },
      {
        title: "Resultado verificável",
        description:
          "A galeria reúne cinco vistas: o ângulo principal do produto, dois ângulos alternativos, uma vista superior dos controles e uma vista traseira das conexões. Em conjunto, documentam a forma geral e detalhes que não aparecem em uma única renderização.",
      },
    ],
  },
  {
    id: "handheld-console",
    number: "02",
    title: "Playdate Console",
    category: "3D",
    area: "3d",
    status: "Concluído",
    tools: ["Blender"],
    description:
      "Conceito de console portátil compacto com manivela, apresentado por renderizações que destacam a estrutura amarela, os controles, a tela e sua silhueta característica.",
    image: handheldImage,
    imageAlt: "Vista frontal de um console portátil amarelo com manivela",
    video: {
      src: "videos/playdate-360.mp4",
      title: "Renderização 360° do Playdate",
    },
    gallery: [
      { src: handheldImage, alt: "Vista frontal do console portátil amarelo" },
      { src: handheldBack, alt: "Painel traseiro do console portátil" },
      { src: handheldCenter, alt: "Vista em três quartos do console portátil" },
      { src: handheldLeft, alt: "Vista lateral do console portátil" },
      { src: handheldUp, alt: "Detalhe frontal da tela e dos controles do console portátil" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "Desenvolver o conceito de um console portátil compacto com manivela e apresentá-lo por meio de vistas claras que comuniquem suas proporções, controles e tela.",
      },
      {
        title: "Direção visual",
        description:
          "A composição utiliza contraste, diferenciação de materiais e uma silhueta marcante para comunicar uma linguagem de produto consistente. A imagem final busca transmitir materialidade, intenção e acabamento visual profissional.",
      },
      {
        title: "O que este projeto demonstra",
        description:
          "Esta renderização demonstra a capacidade de transformar uma ideia em um conceito de produto 3D coerente, utilizando Blender, iluminação e escolhas cuidadosas de apresentação.",
      },
    ],
  },
  {
    id: "colosseum",
    number: "03",
    title: "Colosseum",
    category: "3D",
    area: "3d",
    status: "Em andamento",
    tools: ["Blender", "Architecture study", "Referência históricas"],
    description:
      "Estudo de reconstrução 3D do Coliseu fundamentado em plantas arquitetônicas e referências arqueológicas, com o objetivo de compreender sua geometria, circulação e organização vertical. O projeto é conduzido como um processo de modelagem baseado em pesquisa e evidências, não como uma restauração histórica definitiva.",
    image: colosseumPlan,
    imageAlt: "Estudo de plantas por nível do Coliseu e pranchas de reconstrução arquitetônica",
    galleryLabel: "Referência histórica",
    galleryNotice:
      "A reconstrução 3D ainda está em andamento. Esta galeria reúne pranchas de referência utilizadas na pesquisa; elas não representam o modelo atual.",
    gallery: [
      { src: colosseumPlan, alt: "Planta geral dos níveis do Coliseu" },
      { src: colosseumFacade, alt: "Estudo da elevação principal e da fachada do Coliseu" },
      { src: colosseumSection, alt: "Corte geral do Coliseu" },
      { src: colosseumDetail, alt: "Elevação detalhada e corte da fachada" },
      { src: colosseumGround, alt: "Estudo de reconstrução do nível do solo" },
      { src: colosseumGroundFloor, alt: "Planta do térreo e análise de circulação" },
      { src: colosseumLevelOne, alt: "Análise do primeiro nível de acesso" },
      { src: colosseumFirstFloor, alt: "Estudo de reconstrução do primeiro pavimento" },
      { src: colosseumLevelTwo, alt: "Estudo de acesso e chegada ao segundo pavimento" },
      { src: colosseumSecond, alt: "Estudo arquitetônico do segundo pavimento" },
      { src: colosseumThird, alt: "Estudo de reconstrução do terceiro pavimento" },
      { src: colosseumAxonometric, alt: "Vista axonométrica do conjunto do Coliseu" },
    ],
    visualLabel: "Pesquisa em andamento",
    visual: "visual--colosseum",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "O objetivo é reconstruir digitalmente o Coliseu por meio da leitura cuidadosa de sua implantação, distribuição das arquibancadas, percursos de circulação e organização vertical, utilizando pranchas arquitetônicas e análise histórica como base.",
      },
      {
        title: "Método e fontes",
        description:
          "O projeto parte de pranchas arquitetônicas com plantas gerais por nível, elevações de fachadas, cortes, rotas de acesso e estudos axonométricos. Essas referências ajudam a compreender a geometria elíptica, os anéis concêntricos das arquibancadas, a circulação de serviço e a organização em camadas do anfiteatro.",
      },
      {
        title: "Produção e interpretação",
        description:
          "A reconstrução 3D está em desenvolvimento. As pranchas arquitetônicas orientam a modelagem da forma elíptica, dos anéis de arquibancadas, da circulação e dos níveis verticais; as interpretações serão identificadas conforme o modelo evoluir.",
      },
      {
        title: "Evidências do projeto",
        description:
          "A galeria atual contém 12 pranchas históricas de referência, abrangendo plantas, elevações, cortes, circulação e uma vista axonométrica. Elas documentam a etapa de pesquisa; a imagem axonométrica é uma referência, não uma renderização do modelo. O resultado 3D será adicionado conforme a reconstrução avançar.",
      },
      {
        title: "O que este projeto demonstra",
        description:
          "Nesta etapa, o material publicado apresenta o levantamento de referências e a análise arquitetônica que fundamentam o projeto. A modelagem ainda está em andamento, portanto a estrutura 3D final ainda não está disponível.",
      },
    ],
  },
  {
    id: "jewelry",
    number: "04",
    title: "Constelação Floral",
    category: "3D",
    area: "3d",
    status: "Em andamento",
    tools: ["Blender", "Design conceitual", "Briefing com apoio de IA"],
    description:
      "Conceito de joalheria desenvolvido em torno de uma trilogia de anéis florais inspirada nas etapas do amor: namoro, noivado e casamento. O projeto utiliza painéis de referências e uma apresentação conceitual estruturada para conectar narrativa emocional, escolhas de materiais, linguagem formal e composição sofisticada.",
    image: jewelryBoard,
    imageAlt: "Prancha conceitual da Constelação Floral com painéis visuais e referências de design",
    gallery: [
      { src: jewelryBoard, alt: "Prancha conceitual Constelação Floral" },
      { src: jewelryMoodboardOne, alt: "Painel de referências conceituais de joalheria" },
      { src: jewelryMoodboardTwo, alt: "Segundo painel de joalheria com referências de materiais" },
      { src: jewelryMoodboardThree, alt: "Terceiro painel de joalheria com referências de design" },
    ],
    visualLabel: "Conceito em desenvolvimento",
    visual: "visual--jewelry",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "Traduzir uma narrativa romântica em um conceito de joalheria sofisticada, no qual a metáfora de uma estrela que se transforma em flor representa a evolução de um relacionamento rumo a um compromisso duradouro, expressa por formas orgânicas, materiais e composição refinada.",
      },
      {
        title: "Conceito e direção visual",
        description:
          "A coleção é estruturada em três etapas: namoro, noivado e casamento. Cada anel combina hastes florais, brilho em forma de estrela e equilíbrio escultural para representar o amadurecimento afetivo. Materiais como ouro rosé, ouro branco, morganita e diamantes reforçam a elegância e o simbolismo.",
      },
      {
        title: "Pesquisa e processo de desenvolvimento",
        description:
          "O conceito foi desenvolvido a partir de imagens de referência, painéis visuais e um fluxo de briefing que ajudou a organizar a linguagem formal, a composição e a narrativa dos materiais antes do refinamento final. Isso manteve o projeto estruturado como um processo de desenvolvimento de design, e não apenas como uma apresentação decorativa.",
      },
      {
        title: "Registros do projeto",
        description:
          "O trabalho reúne a prancha conceitual central, referências complementares, painéis visuais e estudos de design que mostram a evolução da narrativa da coleção. O projeto continua em andamento, mas sua história e direção visual já estão definidas.",
      },
      {
        title: "Escopo atual",
        description:
          "Este é um projeto de joalheria em fase conceitual, não uma coleção finalizada para produção. A linguagem de design está documentada e coerente, mas ainda são necessários refinamento dos materiais, renderizações finais e um processo mais completo de validação voltado à fabricação.",
      },
    ],
  },
  {
    id: "coca-cola-bottle",
    number: "05",
    title: "Coca-Cola Bottle",
    category: "3D",
    area: "3d",
    status: "Concluído",
    tools: ["Blender"],
    description:
      "Estudo de renderização de uma clássica garrafa de refrigerante em vidro, utilizando reflexos, condensação e iluminação de estúdio controlada para destacar o material e a silhueta.",
    image: cocaColaDark,
    imageAlt: "Renderização de garrafa de vidro da Coca-Cola em fundo escuro de estúdio",
    gallery: [
      { src: cocaColaDark, alt: "Garrafa de vidro com condensação em cena de estúdio escura" },
      { src: cocaColaWarm, alt: "Renderização de garrafa de vidro com iluminação quente e gotas refletivas" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "Criar uma visualização de produto que comunique a forma e o material de vidro de uma garrafa de refrigerante por meio de uma composição de estúdio equilibrada.",
      },
      {
        title: "Direção visual",
        description:
          "Fundos escuros, reflexos controlados e detalhes de condensação destacam a superfície da garrafa e criam duas atmosferas de iluminação distintas.",
      },
    ],
  },
  {
    id: "planetary-scene",
    number: "06",
    title: "Planetary Scene",
    category: "3D",
    area: "3d",
    status: "Concluído",
    tools: ["Blender"],
    description:
      "Coleção de renderizações de cenas planetárias que explora escala, iluminação atmosférica, detalhes de superfície e composição, acompanhada por um estudo em wireframe.",
    image: planetarySystem,
    imageAlt: "Planeta e lua menor em composição sobre fundo espacial escuro",
    gallery: [
      { src: planetarySystem, alt: "Composição de sistema planetário com um planeta grande e uma lua menor" },
      { src: planetMoonWide, alt: "Vista ampla de um planeta e sua lua no espaço" },
      { src: planetMoonTall, alt: "Composição vertical de um planeta e sua lua" },
      { src: planetMoonDark, alt: "Composição planetária escura com lua em contraluz" },
      { src: planetCloseup, alt: "Vista aproximada de planeta texturizado em sombra" },
      { src: planetOrbitClose, alt: "Vista aproximada de planeta com corpo celeste em órbita" },
      { src: planetMaterial, alt: "Estudo abstrato de material planetário cinza e esfera" },
      { src: planetWireframe, alt: "Estudo de esfera em wireframe laranja sobre fundo preto" },
    ],
    visual: "visual--colosseum",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "Explorar formas planetárias e sua relação com luz, escala e espaço negativo em uma série de composições de cena.",
      },
      {
        title: "Processo e apresentação",
        description:
          "A coleção reúne cenas espaciais finalizadas, estudos aproximados, exploração de materiais e uma vista em wireframe, apresentando tanto o resultado renderizado quanto a estrutura das formas.",
      },
    ],
  },
  {
    id: "laser-study",
    number: "07",
    title: "Laser Interaction Study",
    category: "3D",
    area: "3d",
    status: "Concluído",
    tools: ["Blender"],
    description:
      "Conjunto de renderizações de estúdio que estuda um feixe de laser luminoso ao atingir e atravessar formas geométricas simples, com ênfase em brilho, faíscas e iluminação dramática.",
    image: laserCube,
    imageAlt: "Feixe de laser luminoso atingindo um bloco geométrico em cena de estúdio",
    video: {
      src: "videos/laser-study.mp4",
      title: "Renderização da animação de laser",
    },
    gallery: [
      { src: laserCube, alt: "Feixe de laser atingindo um bloco geométrico" },
      { src: laserImpact, alt: "Detalhe das faíscas no ponto de impacto do laser" },
      { src: laserForms, alt: "Feixe de laser atravessando várias formas geométricas" },
      { src: laserBeam, alt: "Detalhe aproximado de um feixe de laser luminoso" },
    ],
    visual: "visual--product",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "Estudar como uma fonte de luz concentrada pode se tornar o ponto focal de uma cena minimalista por meio de brilho, faíscas e interação com superfícies geométricas.",
      },
      {
        title: "Direção visual",
        description:
          "As imagens alternam entre composições amplas e detalhes aproximados, equilibrando o feixe luminoso com fundos de estúdio discretos e formas simples.",
      },
    ],
  },
  {
    id: "ice-cream-panda",
    number: "08",
    title: "Ice Cream Panda",
    category: "Code",
    area: "code",
    status: "Concluído",
    tools: ["HTML", "JavaScript", "CSS"],
    description:
      "Página inicial responsiva, no formato de vitrine virtual, para uma marca fictícia de sorvetes, criada para comunicar identidade de produto, hierarquia visual e uma experiência comercial refinada.",
    image: iceCreamImage,
    imageAlt: "Captura de tela do site Ice Cream Panda",
    sourceNotice:
      "O repositório de grupo atualmente vinculado documenta um projeto diferente, chamado Sorveteria. O link do código-fonte ficará indisponível até que o repositório correto do Ice Cream Panda seja confirmado.",
    gallery: [
      { src: iceCreamImage, alt: "Captura de tela do site Ice Cream Panda" },
      { src: iceCreamModal, alt: "Design do modal do projeto Ice Cream Panda" },
    ],
    visual: "visual--code",
    caseStudy: [
      {
        title: "Objetivo do projeto",
        description:
          "Criar uma página inicial responsiva, no formato de vitrine virtual, com identidade visual marcante, hierarquia clara e navegação fluida para uma marca fictícia do segmento de alimentação e estilo de vida.",
      },
      {
        title: "O que projetei e desenvolvi",
        description:
          "O projeto prioriza a apresentação dos produtos, uma estrutura de conteúdo acessível e um layout front-end limpo, leve, acolhedor e fácil de explorar em celulares e computadores.",
      },
      {
        title: "Decisões de implementação",
        description:
          "A interface utiliza HTML semântico, interações leves em JavaScript e estilos em CSS para oferecer ritmo visual refinado, conteúdo legível e comportamento consistente do layout.",
      },
      {
        title: "Contexto acadêmico",
        description:
          "Este projeto foi desenvolvido como parte das atividades de programação web da ETEC, em equipe com Bianca e Fred. O README do repositório do grupo identifica a equipe e contém os links para os arquivos do projeto.",
      },
      {
        title: "Escopo atual",
        description:
          "Este é um conceito front-end completo, não um sistema de comércio eletrônico. Ele demonstra qualidade de interface, pensamento responsivo e capacidade de transformar uma ideia comercial em uma experiência web limpa e consistente.",
      },
    ],
  },
  {
    id: "pizzeria-site",
    number: "09",
    title: "Pizzeria Website",
    category: "Web / UX/UI",
    area: "code",
    status: "Em andamento",
    tools: ["Figma", "HTML", "CSS", "JavaScript"],
    description:
      "Projeto da ETEC para uma pizzaria fictícia de bairro. A etapa atual inclui o briefing, a arquitetura da informação, wireframes de seis páginas em versões desktop e mobile (12 quadros ao todo) e uma biblioteca reutilizável de componentes no Figma. Ainda não é um sistema de pedidos funcional; o próximo passo é transformar as decisões de UX em uma implementação front-end responsiva e, posteriormente, adicionar fluxos conectados a um banco de dados.",
    prototypeFile: "pizzeria-wireframes.html",
    visualLabel: "Pizzeria · UX/UI",
    visual: "visual--code",
    caseStudy: [
      {
        title: "Objetivo e fluxo do usuário",
        description:
          "Ajudar clientes a descobrir opções de pizza e entender como fazer pedidos, mantendo reservas para consumo no local separadas de entrega e retirada. O protótipo clicável contempla Início, Cardápio, Produto, Meu pedido, Sobre e Unidades.",
      },
      {
        title: "Wireframes e decisões responsivas",
        description:
          "Cada uma das seis páginas possui um quadro desktop de 1440 px e um quadro mobile de 390 px, totalizando 12 wireframes. A versão mobile utiliza um menu compacto e uma ação de pedido fixa; os filtros do cardápio permitem rolagem por toque, enquanto as telas de produto e pedido organizam escolhas e valores em etapas legíveis.",
      },
      {
        title: "Decisões técnicas e de escopo",
        description:
          "Os wireframes utilizam padrões de layout compartilhados e uma biblioteca reutilizável de componentes para manter a estrutura das páginas consistente. Preços, endereços, contatos e ações de pedido são espaços reservados: este é um protótipo interativo de UX em baixa fidelidade, não um sistema de pedidos conectado.",
      },
      {
        title: "Entregas verificáveis e próximos passos",
        description:
          "A prévia permite alternar entre os fluxos das seis páginas e comparar os layouts desktop e mobile. O próximo passo mensurável é substituir os espaços reservados por conteúdo validado da marca e do negócio, implementar e testar o front-end responsivo e, depois, integrar dados reais de pedidos.",
      },
    ],
  },
  {
    id: "java-fundamentals-etec",
    number: "11",
    title: "Fundamentos de Java (ETEC)",
    category: "Java / Console",
    area: "code",
    status: "Arquivo",
    tools: ["Java", "Scanner", "Conditionals"],
    image: javaCover,
    imageAlt: "Fotografia aproximada de código com realce de sintaxe na tela de um computador.",
    galleryLabel: "Imagem de capa",
    description:
      "Arquivo acadêmico de exercícios de Java em console do curso técnico da ETEC, abrangendo entrada e saída de dados, operações aritméticas e estruturas de decisão. As listas D e F são desafios resolvidos utilizando apenas estruturas if.",
    repositoryUrl:
      "https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas",
    repositoryLabel: "Ver repositório Java",
    codeSample: {
      title: "A1.java / média aritmética",
      language: "Java",
      note: "Trecho original do repositório da ETEC. Este código é exibido para consulta, mas não é executado no ambiente interativo do navegador.",
      code: `import java.util.Scanner;

public class A1 {
    public static void main(String[] args) {
        double num1, num2, num3, num4, mNum;
        Scanner leia = new Scanner(System.in);

        System.out.println("digite a primeira nota;");
        num1 = leia.nextDouble();
        System.out.println("digite a segunda nota;");
        num2 = leia.nextDouble();
        System.out.println("digite a terceira nota;");
        num3 = leia.nextDouble();
        System.out.println("digite a quarta nota;");
        num4 = leia.nextDouble();

        mNum = (num1 + num2 + num3 + num4) / 4;

        System.out.println("O resultado da sua conta é " + mNum + ";");
    }
}`,
    },
    visualLabel: "JAVA / FUNDAMENTOS",
    visual: "visual--code",
    caseStudy: [
      {
        title: "Escopo do repositório",
        description:
          "Este repositório reúne exercícios individuais de console, organizados por listas de atividades. É um arquivo acadêmico de aprendizagem, não uma aplicação independente.",
      },
      {
        title: "Fundamentos de programação",
        description:
          "Os exercícios praticam entrada de dados pelo console com Scanner, variáveis, cálculos aritméticos, saída formatada e a estrutura básica de programas Java.",
      },
      {
        title: "Desafios com estruturas if",
        description:
          "As listas D e F são desafios resolvidos utilizando apenas estruturas if, exercitando decisões com base em comparações e valores de entrada.",
      },
      {
        title: "Evolução do aprendizado",
        description:
          "Em conjunto, os exercícios documentam a evolução no Java procedural e a aplicação da lógica de programação a problemas pequenos e bem definidos durante o curso da ETEC.",
      },
    ],
  },
  {
    id: "tcc-etec",
    number: "10",
    title: "TCC Etec",
    category: "Code",
    area: "code",
    status: "Planejado",
    tools: [],
    description:
      "Projeto de conclusão de curso da ETEC em planejamento. O escopo e as escolhas tecnológicas ainda não foram definidos; os detalhes serão adicionados conforme o desenvolvimento avançar.",
    visualLabel: "Projeto futuro da ETEC",
    visual: "visual--tool",
  },
];

export function getProjectById(id) {
  return projects.find((project) => project.id === id);
}
