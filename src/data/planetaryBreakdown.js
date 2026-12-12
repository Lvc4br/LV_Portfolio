export const planetarySceneBreakdown = {
  title: "Leitura técnica das evidências",
  intro:
    "Este estudo de caso separa o que está efetivamente registrado na galeria do que ainda precisaria de arquivos de produção para ser comprovado.",
  groups: [
    {
      title: "Composição e iluminação",
      count: "6 registros",
      description:
        "Seis imagens apresentam composições planetárias em enquadramentos amplos e aproximados, incluindo variações de escala, posição dos corpos e leitura de luz e sombra.",
      evidence: "Renders da cena",
    },
    {
      title: "Exploração de material",
      count: "1 registro",
      description:
        "Uma imagem separada registra um estudo visual de material em uma esfera. O arquivo publicado não identifica nós, mapas, parâmetros PBR ou método de criação.",
      evidence: "Estudo de material",
    },
    {
      title: "Forma e malha",
      count: "1 registro",
      description:
        "Uma imagem apresenta uma esfera em wireframe. Ela comprova a existência de um estudo visual de malha, mas não permite concluir densidade, distribuição de polígonos, topologia otimizada ou fluxo de retopologia.",
      evidence: "Estudo de wireframe",
    },
  ],
  limitations: [
    "O repositório não documenta atualmente a versão do Blender, o motor de renderização ou as configurações de render.",
    "Não há arquivos-fonte de cena vinculados a esta página para inspecionar materiais, nós, UVs, modificadores ou geometria.",
    "Não são publicados números de polígonos, resolução de textura, tempos de render ou métricas de desempenho.",
  ],
};
