# Luca Toniolo — 3D × Code Portfolio

> Portfólio pessoal que reúne desenvolvimento de software, experiências web e trabalhos de 3D/arte digital.

<sub>React 19 · Vite 8 · JavaScript · CSS · Vitest · GitHub Pages · Oracle Cloud</sub>

**Acessar o portfólio:** https://lvc4br.github.io/LV_Portfolio/ (publicação após integração do PR) · **Perfil:** https://github.com/Lvc4br

Este projeto apresenta estudos e projetos selecionados em duas frentes — **Software Development** e **Creative Technology**. As páginas de projeto identificam o escopo e o estágio de cada trabalho; galerias e protótipos não representam, por si só, sistemas comerciais completos.

[![CI](https://github.com/Lvc4br/LV_Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Lvc4br/LV_Portfolio/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

## Visualizar alterações sem instalar nada

Para abrir uma versão navegável da branch de desenvolvimento no navegador, use o ambiente online StackBlitz:

**[Abrir branch de desenvolvimento no StackBlitz](https://stackblitz.com/github/Lvc4br/LV_Portfolio/tree/fix/mobile-scroll-performance-ptbr)**

O StackBlitz importa o repositório/branch e instala as dependências no ambiente virtual. Quando o projeto terminar de iniciar, abra a pré-visualização do servidor Vite. O primeiro carregamento pode demorar; disponibilidade e compatibilidade dependem do serviço externo.

Alternativas:
- [Endereço gratuito planejado](https://lvc4br.github.io/LV_Portfolio/) — será ativado após a integração do PR e a configuração do GitHub Pages.
- [Pull request #19](https://github.com/Lvc4br/LV_Portfolio/pull/19) — acompanhar commits e validação.

## Arquitetura

A aplicação é uma SPA em React/Vite. O React Router organiza a navegação; o catálogo de projetos e os assets são mantidos no próprio repositório, sem CMS ou banco de dados para o conteúdo.

```mermaid
flowchart TD
    A[index.html] --> B[main.jsx]
    B --> C[App.jsx / React Router]
    C --> D[Pages and components]
    D --> E[projects.js + local assets]
    D --> F[Getform contact]
    D -. opcional .-> G[Nexo tracker]
    G --> H[POST /api/v1/collect]
```

```text
src/
├── App.jsx / main.jsx         # entrada e composição
├── components/                # layout, seções e componentes de interface
├── data/projects.js           # catálogo e metadados dos projetos
├── assets/                    # imagens dos projetos
└── lib/
    ├── analytics.js           # inicialização do tracker opcional
    ├── nexo-tracker.js        # coleta de eventos no navegador
    └── analytics-path.js      # normalização de caminhos
public/
├── pizzeria-wireframes.html   # protótipo interativo
├── og-image.jpg               # imagem social
└── curriculo-luca-toniolo.pdf
```

## Rotas

| Caminho | Conteúdo |
|---|---|
| `/` | apresentação, destaques, habilidades, sobre e contato |
| `/work` | índice de categorias |
| `/work/3d` | galeria 3D |
| `/work/3d/:id` | detalhe de projeto 3D |
| `/work/code` | galeria de programação |
| `/work/code/:id` | detalhe de projeto de código |

Os dados de cada projeto (status, ferramentas, descrição, galeria e estudo de caso) são definidos em `src/data/projects.js`. O status da página descreve o trabalho apresentado, não a conclusão de um sistema comercial.

## Tecnologias

- React 19, React DOM, React Router 7
- Vite 8, JavaScript e CSS
- Nexo Analytics opcional
- Getform para formulário de contato
- Vitest, Testing Library, jsdom e ESLint
- Sharp para otimização de imagens

## Executar e verificar

Requisitos: Node.js e npm.

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
npm run preview
npm run optimize:images
```

O servidor Vite usa a porta `4173` e exige que ela esteja disponível. A otimização de imagens regenera assets WebP e a imagem social. O workflow de CI executa lint, testes e build em cada push para `main` e pull request.

Os testes incluem navegação por rotas, componentes, normalização de caminhos de analytics, comportamento do loader com movimento reduzido e integridade do catálogo (IDs únicos, metadados mínimos, texto alternativo e ordenação). Eles não substituem uma verificação visual em navegadores reais, dispositivos móveis ou o teste do formulário publicado.

## Analytics

O tracker Nexo envia eventos para `POST /api/v1/collect` apenas quando `VITE_NEXO_COLLECT_URL` e `VITE_NEXO_SITE_ID` estão configuradas e as condições de execução permitem coleta. O payload usa nomes de eventos controlados e caminhos permitidos; não envia valores de formulário, query strings ou referenciador. Respeita Do Not Track e ignora falhas de coleta para não bloquear a interface.

**Limite de implantação:** a configuração local do tracker não ativa coleta no site publicado. Para produção, a API Nexo precisa estar acessível por HTTPS, aceitar a origem do portfólio e usar armazenamento persistente. Se as variáveis do Nexo não estiverem configuradas no ambiente de produção, o tracker fica inativo.

## Projetos apresentados

- **3D:** ATEM Mini Pro, Playdate Console, Coca-Cola Bottle, cena planetária e estudos de laser.
- **Em desenvolvimento:** reconstrução do Coliseu e conceito de joias Constelação Floral.
- **Front-end:** Ice Cream Panda.
- **UX/UI:** protótipo de pizzaria com seis fluxos em desktop e mobile (12 wireframes); pedidos e persistência não estão implementados.
- **Acadêmico:** exercícios Java em repositório separado.

Consulte o status de cada projeto no catálogo. Galerias e wireframes são demonstrações, não prova de funcionalidades de produção.

## Implantação em múltiplas plataformas

O mesmo código-fonte pode ser compilado e hospedado em dois ambientes:

| Plataforma | Papel | Endereço / estratégia |
|---|---|---|
| **GitHub Pages (agora)** | Publicação gratuita temporária | GitHub Actions; base `/LV_Portfolio/`, HTTPS e rotas pré-renderizadas |
| **Oracle Cloud (objetivo futuro)** | Hospedagem principal, se permanecer gratuita | VM Ubuntu + Nginx; DNS gratuito e HTTPS, sem comprar domínio |

A configuração de build é portátil: `VITE_BASE_PATH` define o prefixo de publicação e `VITE_SITE_URL` define a origem canônica. O workflow do GitHub Pages usa `/LV_Portfolio/`; a futura OCI usará `/`. O script de build gera metadados, sitemap e robots.txt para o endereço escolhido.

**Guia completo:** [docs/deployment-matrix.md](docs/deployment-matrix.md).

- Vercel: não faz parte do fluxo de publicação deste portfólio.
- GitHub Pages: habilite Pages com origem **GitHub Actions** em Settings → Pages. O workflow publica a branch `main`.
- Oracle Cloud: prepare uma VM Ubuntu com Nginx e configure os segredos descritos no guia. A publicação pelo workflow é manual (`workflow_dispatch`) para evitar deploys involuntários.

O formulário continua usando Getform. O tracker Nexo só coleta quando sua API HTTPS e as variáveis correspondentes estão configuradas. Variáveis prefixadas com `VITE_` são incorporadas ao bundle do navegador; nunca coloque segredos nelas. Para detalhes do tracker, veja o README do [Nexo Analytics](https://github.com/Lvc4br/nexo-analytics).

**Autor:** Luca Toniolo — [GitHub](https://github.com/Lvc4br) · [LinkedIn](https://linkedin.com/in/luca-toniolo)

## Uso de IA

Este projeto foi desenvolvido com apoio de IA.
O autor revisa e testa o código incorporado.
