export const laserStudyBreakdown = {
  title: "Leitura técnica das evidências",
  intro:
    "A página reúne quatro imagens renderizadas e um vídeo de animação. Esta leitura descreve apenas o conteúdo visual publicado, sem atribuir uma implementação técnica que não esteja documentada.",
  groups: [
    {
      title: "Interação entre feixe e geometria",
      count: "2 imagens",
      description:
        "Os dois registros mostram o feixe em relação a uma forma geométrica e um detalhe da região de impacto. Eles permitem comparar a leitura da cena ampla com a aproximação do ponto de contato.",
      evidence: "Composição e impacto",
      observations: [
        {
          title: "Feixe e bloco geométrico",
          description:
            "A imagem principal registra o feixe luminoso atingindo um bloco. O enquadramento evidencia a relação espacial entre a fonte visual e a superfície atingida, mas não identifica a técnica de iluminação usada.",
        },
        {
          title: "Detalhe do impacto",
          description:
            "A aproximação destaca faíscas no ponto de impacto. A imagem comprova o efeito visual apresentado, mas não comprova partículas simuladas nem interação física.",
        },
      ],
    },
    {
      title: "Variação de formas e enquadramentos",
      count: "2 imagens",
      description:
        "Os outros dois registros mostram o feixe atravessando múltiplas formas e um detalhe aproximado do próprio feixe.",
      evidence: "Estudos de cena",
      observations: [
        {
          title: "Feixe entre formas",
          description:
            "A imagem apresenta o feixe passando por múltiplas formas geométricas. Ela permite observar a composição conjunta dos elementos, sem comprovar refração, transparência física ou simulação óptica.",
        },
        {
          title: "Detalhe do feixe",
          description:
            "O enquadramento aproxima a faixa luminosa e sua aparência visual. Não permite identificar, isoladamente, valores de emissão, volumetria ou configuração de pós-processamento.",
        },
      ],
    },
    {
      title: "Registro em movimento",
      count: "1 vídeo",
      description:
        "O projeto disponibiliza um vídeo identificado como render de animação. O arquivo permite observar o resultado em movimento, mas não documenta curvas, keyframes, duração técnica, simulação ou configuração de render.",
      evidence: "Vídeo publicado",
      observations: [
        {
          title: "Animação renderizada",
          description:
            "O vídeo é a evidência publicada para avaliar a continuidade visual do efeito ao longo do tempo. Sem o arquivo de produção, não é possível determinar como o movimento foi construído.",
        },
      ],
    },
  ],
  limitations: [
    "O repositório não inclui um arquivo-fonte Blender associado à página para inspecionar objetos, luzes, materiais ou composição.",
    "Não há evidência publicada de valores de emissão, nós de shader, volumetria, glow por composição, partículas ou simulação física; portanto, nenhum desses métodos é atribuído ao projeto.",
    "Não são documentados duração, taxa de quadros, resolução, motor de renderização, tempo de render ou métricas de desempenho do vídeo.",
  ],
};
