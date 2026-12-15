export const planetarySceneBreakdown = {
  title: "Leitura técnica das evidências",
  intro:
    "Este estudo de caso separa o que está efetivamente registrado na galeria do que ainda precisaria de arquivos de produção para ser comprovado.",
  groups: [
    {
      title: "Composição e iluminação",
      count: "6 registros",
      description:
        "As seis imagens registram variações de enquadramento e composição da cena. As observações abaixo descrevem apenas o que está identificado nas imagens publicadas, sem presumir como a cena foi construída.",
      evidence: "Renders da cena",
      observations: [
        {
          title: "Sistema planetário",
          description:
            "Composição com um planeta de maior escala e um corpo menor ao fundo, conforme o enquadramento principal da galeria.",
        },
        {
          title: "Vista ampla",
          description:
            "Enquadramento horizontal de um planeta e sua lua, útil para observar a relação visual entre os dois corpos.",
        },
        {
          title: "Composição vertical",
          description:
            "Variação vertical da composição entre planeta e lua, permitindo comparar a distribuição dos elementos no quadro.",
        },
        {
          title: "Composição em contraluz",
          description:
            "Cena escura com a lua descrita na galeria como iluminada por trás; a imagem registra o efeito visual, não a configuração de luz utilizada.",
        },
        {
          title: "Aproximação do planeta",
          description:
            "Enquadramento aproximado de um planeta texturizado em região de sombra, conforme a descrição da imagem.",
        },
        {
          title: "Aproximação orbital",
          description:
            "Vista aproximada do planeta com um corpo próximo identificado na galeria como elemento em órbita; não comprova parâmetros orbitais ou simulação física.",
        },
      ],
    },
    {
      title: "Exploração de material",
      count: "1 registro",
      description:
        "Uma imagem separada registra um estudo visual de material em uma esfera. O arquivo publicado não identifica nós, mapas, parâmetros PBR ou método de criação.",
      evidence: "Estudo de material",
      observations: [
        {
          title: "Esfera de estudo",
          description:
            "Registro visual de uma esfera com aparência cinza abstrata. Sem o arquivo-fonte, não é possível atribuir a aparência a um shader, mapa ou configuração específica.",
        },
      ],
    },
    {
      title: "Forma e malha",
      count: "1 registro",
      description:
        "Uma imagem apresenta uma esfera em wireframe. Ela comprova a existência de um estudo visual de malha, mas não permite concluir densidade, distribuição de polígonos, topologia otimizada ou fluxo de retopologia.",
      evidence: "Estudo de wireframe",
      observations: [
        {
          title: "Visualização em aramado",
          description:
            "A imagem mostra uma esfera com linhas de malha destacadas. A visualização não fornece contagem de polígonos, fluxo de edge loops ou avaliação de qualidade topológica.",
        },
      ],
    },
  ],
  limitations: [
    "O repositório não documenta atualmente a versão do Blender, o motor de renderização ou as configurações de render.",
    "Não há arquivos-fonte de cena vinculados a esta página para inspecionar materiais, nós, UVs, modificadores ou geometria.",
    "Não são publicados números de polígonos, resolução de textura, tempos de render ou métricas de desempenho.",
    "As legendas das imagens permitem identificar os enquadramentos apresentados, mas não comprovam a ordem de produção nem as decisões tomadas durante a criação.",
  ],
};
