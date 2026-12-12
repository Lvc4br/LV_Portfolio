export const atemMiniProBreakdown = {
  title: "Leitura técnica das evidências",
  intro:
    "O conjunto publicado contém cinco renders do ATEM Mini Pro. A análise abaixo organiza o que cada vista permite observar, sem tratar a visualização como documentação de fabricação ou projeto CAD.",
  groups: [
    {
      title: "Volume e silhueta do produto",
      count: "3 imagens",
      description:
        "A vista principal em três quartos e dois ângulos alternativos registram o volume externo e a silhueta do equipamento sob perspectivas diferentes. Essas imagens ajudam a comparar proporções visuais, mas não fornecem dimensões físicas verificadas.",
      evidence: "Vistas em perspectiva",
    },
    {
      title: "Controles superiores",
      count: "1 imagem",
      description:
        "A vista superior concentra a leitura dos controles visíveis no painel. Ela complementa as perspectivas e permite observar a organização visual da superfície superior.",
      evidence: "Vista superior",
    },
    {
      title: "Conexões traseiras",
      count: "1 imagem",
      description:
        "A vista traseira documenta as conexões e portas representadas no equipamento, cobrindo uma região que não aparece nas vistas frontais e em três quartos.",
      evidence: "Vista traseira",
    },
  ],
  limitations: [
    "O repositório não disponibiliza um arquivo-fonte Blender vinculado a esta página para inspecionar malha, modificadores, materiais, UVs ou iluminação.",
    "As imagens não comprovam dimensões, tolerâncias, encaixes internos, componentes eletrônicos ou precisão de engenharia; o projeto é apresentado como visualização externa de produto.",
    "Não são publicados contagem de polígonos, mapas e resolução de textura, parâmetros de render, tempo de render ou medições de desempenho.",
  ],
};
