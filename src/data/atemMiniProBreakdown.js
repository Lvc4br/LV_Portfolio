export const atemMiniProBreakdown = {
  title: "Leitura técnica das evidências",
  intro:
    "Este estudo reúne cinco renderizações do ATEM Mini Pro feitas no Blender. A análise organiza o que cada enquadramento documenta visualmente e separa observações das informações que exigiriam acesso ao arquivo-fonte ou medições independentes.",
  groups: [
    {
      title: "Volume externo e silhueta",
      count: "3 imagens",
      description:
        "A vista principal em três quartos e dois ângulos alternativos mostram o volume externo do equipamento sob perspectivas diferentes. Elas permitem avaliar a leitura visual da forma e a consistência da apresentação, mas não comprovam dimensões físicas ou precisão de engenharia.",
      evidence: "Vistas em perspectiva",
    },
    {
      title: "Painel superior e controles",
      count: "1 imagem",
      description:
        "A vista superior registra a disposição visual dos controles representados na superfície do equipamento. Ela complementa as perspectivas, que não permitem observar essa área com o mesmo nível de clareza.",
      evidence: "Vista superior",
    },
    {
      title: "Painel traseiro e conexões",
      count: "1 imagem",
      description:
        "A vista traseira registra as portas e conexões representadas no modelo. É uma evidência visual da apresentação externa dessa face, não uma validação elétrica, funcional ou dimensional das conexões.",
      evidence: "Vista traseira",
    },
  ],
  limitations: [
    "Não há, nesta publicação, arquivo-fonte Blender disponível para inspecionar topologia, modificadores, UVs, materiais, nós ou configuração de iluminação.",
    "As renderizações não comprovam dimensões, tolerâncias, encaixes internos, componentes eletrônicos ou precisão para fabricação. O escopo apresentado é visualização externa de produto, não CAD validado para produção.",
    "Não foram publicados dados mensuráveis de contagem de polígonos, resolução de texturas, parâmetros de renderização, tempo de render ou desempenho.",
  ],
};
