# LV Digital Works

Portfólio digital de **Luca Toniolo**, criado para apresentar trabalhos selecionados de desenvolvimento de software, computação gráfica 3D e tecnologia criativa.

<sub>React 19 · Vite 8 · JavaScript · React Router · Three.js · GSAP · CSS · Vitest</sub>

**Site público:** [lvc4br.github.io/LV_Portfolio](https://lvc4br.github.io/LV_Portfolio/)  
**Repositório:** [Lvc4br/LV_Portfolio](https://github.com/Lvc4br/LV_Portfolio)  
**Autor:** [Luca Toniolo](https://github.com/Lvc4br)

---

## Sobre o portfólio

O LV Digital Works funciona como uma vitrine curada de projetos e estudos. A proposta é aproximar três frentes:

- **Software Development:** desenvolvimento web e experiências digitais.
- **3D & Computer Graphics:** modelagem, materiais, iluminação, renderização e visualização de produtos.
- **Creative Technology:** experimentação visual e integração entre criação e tecnologia.

O conteúdo publicado identifica a natureza e o estágio de cada trabalho. Um estudo visual, protótipo ou projeto em andamento não deve ser interpretado como um produto comercial completo.

## Tecnologias

- **Interface:** React 19, React DOM e React Router.
- **Build e desenvolvimento:** Vite 8 e JavaScript.
- **3D e animação:** Three.js e GSAP.
- **Estilo:** CSS.
- **Qualidade:** Vitest, Testing Library e ESLint.
- **Imagens:** Sharp para otimização de assets.

As dependências e versões efetivas estão declaradas em `package.json`.

## Estrutura principal

```text
LV_Portfolio/
├── public/                 # arquivos estáticos e mídia pública
├── src/
│   ├── assets/             # imagens e recursos visuais
│   ├── components/         # componentes da interface
│   ├── data/               # catálogo e conteúdo dos projetos
│   ├── pages/               # páginas da aplicação
│   ├── lib/                 # utilitários da aplicação
│   ├── App.jsx              # composição e rotas
│   └── main.jsx             # ponto de entrada
├── docs/                    # documentação deste repositório
├── scripts/                 # build, pré-renderização e manutenção
├── .github/workflows/       # CI e publicação
├── index.html
├── package.json
└── vite.config.js
```

A estrutura pode evoluir conforme o projeto. O catálogo de trabalhos é mantido nos arquivos de dados da própria aplicação, em especial `src/data/projects.js`.

## Executar localmente

**Requisitos:** Node.js compatível com o projeto e npm.

Clone este repositório e execute:

```bash
git clone https://github.com/Lvc4br/LV_Portfolio.git
cd LV_Portfolio
npm ci
npm run dev
```

O servidor de desenvolvimento utiliza a porta `4173` e exige que ela esteja disponível.

### Verificações

```bash
npm run lint
npm test
npm run build
npm run preview
```

Para otimizar as imagens do projeto:

```bash
npm run optimize:images
```

## Publicação

O destino oficial do frontend é **GitHub Pages**:

[https://lvc4br.github.io/LV_Portfolio/](https://lvc4br.github.io/LV_Portfolio/)

A publicação é automatizada pelo workflow [Deploy to GitHub Pages](.github/workflows/deploy-github-pages.yml), executado em atualizações da branch `main` ou por acionamento manual permitido pelo próprio workflow.

O processo de publicação:

1. instala as dependências com `npm ci`;
2. executa lint e testes;
3. gera o build de produção;
4. publica o conteúdo de `dist/` no GitHub Pages.

A configuração de build do GitHub Pages utiliza:

- `VITE_BASE_PATH=/LV_Portfolio/`
- `VITE_SITE_URL=https://lvc4br.github.io`

O sucesso de um workflow confirma a execução da automação e a publicação do artefato. Ele não substitui testes visuais e funcionais no navegador após o deploy.

## Conteúdo e atualização dos projetos

Os projetos apresentados no site são organizados no catálogo da aplicação. Ao atualizar um trabalho, mantenha coerência entre:

- título e descrição;
- categoria e ferramentas utilizadas;
- imagens, vídeos e demais mídias;
- estágio real do trabalho;
- limitações e resultados que possam ser demonstrados.

Não publique materiais confidenciais, dados pessoais de terceiros ou conteúdo sem autorização de uso.

## Licença e direitos autorais

Este repositório e seus conteúdos originais são proprietários e reservados, conforme o arquivo [LICENSE](LICENSE). Dependências e materiais de terceiros permanecem sujeitos às respectivas licenças.

## Escopo deste README

Este documento descreve **exclusivamente o repositório LV_Portfolio e o site LV Digital Works**. Não é documentação técnica, histórico, roadmap ou relatório de qualquer outro projeto ou repositório.
