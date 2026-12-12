export const laserStudyBreakdown = {
  title: "Leitura técnica das evidências",
  intro:
    "A página reúne quatro imagens renderizadas e um vídeo de animação. Esta leitura descreve apenas o conteúdo visual publicado, sem atribuir uma implementação técnica que não esteja documentada.",
  groups: [
    {
      title: "Interação entre feixe e geometria",
      count: "2 imagens",
      description:
        "A imagem principal apresenta um feixe luminoso incidindo sobre um bloco geométrico. Outra imagem aproxima a região de impacto e mostra detalhes visuais de faíscas. As imagens documentam o resultado visual, não o método usado para produzi-lo.",
      evidence: "Composição e impacto",
    },
    {
      title: "Variação de formas e enquadramentos",
      count: "2 imagens",
      description:
        "Uma imagem mostra o feixe atravessando múltiplas formas geométricas; outra isola um detalhe do feixe. Em conjunto, os enquadramentos permitem observar a apresentação do elemento luminoso em diferentes escalas.",
      evidence: "Estudos de cena",
    },
    {
      title: "Registro em movimento",
      count: "1 vídeo",
      description:
        "O projeto disponibiliza um vídeo identificado como render de animação. O arquivo permite observar o resultado em movimento, mas não documenta curvas, keyframes, duração técnica, simulação ou configuração de render.",
      evidence: "Vídeo publicado",
    },
  ],
  limitations: [
    "O repositório não inclui um arquivo-fonte Blender associado à página para inspecionar objetos, luzes, materiais ou composição.",
    "Não há evidência publicada de valores de emissão, nós de shader, volumetria, glow por composição, partículas ou simulação física; portanto, nenhum desses métodos é atribuído ao projeto.",
    "Não são documentados duração, taxa de quadros, resolução, motor de renderização, tempo de render ou métricas de desempenho do vídeo.",
  ],
};
