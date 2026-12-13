# Integração do catálogo público de projetos

## Contrato consumido

O frontend consulta `GET /api/v1/projects` usando a origem configurada em `VITE_API_BASE_URL`. O contrato expandido retorna registros publicados com:

- Identidade e apresentação: `id`, `slug`, `number`, `title`, `description`, `category`, `area`, `status`, `image_url`, `image_alt`.
- Organização: `disciplines`, `specialties`, `tools`.
- Evidências: `gallery`, `case_study`, `video`, `code_sample`.
- Apresentação e fontes: `visual`, `visual_label`, `gallery_label`, `gallery_notice`, `source_notice`, `repository_url`, `repository_label`, `prototype_file`, `model_url`.
- Estado: `published`.

O frontend aceita somente registros publicados com ID, slug e título válidos. URLs remotas exigem HTTPS e não podem conter credenciais; referências locais de mídia rejeitam traversal e protocolos executáveis. Galerias e estudos de caso inválidos são descartados item a item.

## Estratégia de sincronização

O catálogo local continua sendo o fallback editorial e de conteúdo. A API pode atualizar metadados e conteúdo de projetos existentes, preservando dados locais quando um registro antigo não possui os novos campos. Novos slugs publicados são adicionados ao catálogo quando possuem uma área válida (`3d` ou `code`), com estrutura de galeria, ferramentas e estudo de caso fornecida pelo backend.

Quando `VITE_API_BASE_URL` está configurada no ambiente de build, `scripts/prerender-routes.js` consulta o endpoint público, inclui os projetos publicados no sitemap e gera HTML/canonical/OG metadata para cada rota `/work/{area}/{slug}`. Se a API estiver indisponível, o build registra um aviso e mantém as rotas estáticas locais; portanto, o deploy não fica dependente da disponibilidade momentânea do backend. O Vercel também tem um rewrite de fallback para `/work/:area/:id`: páginas conhecidas continuam servindo seus HTMLs pré-renderizados, enquanto um slug novo recebe o shell SPA e aguarda o catálogo remoto antes de decidir se deve redirecionar.

A evolução do contrato é versionada pela migration `0010_project_catalog_content`. A migration apenas faz parte do código e do CI: não foi aplicada no Neon principal. Antes de qualquer aplicação real ainda são obrigatórios backup/restore isolado, revisão de grants, plano de rollback e autorização explícita para o banco/branch de destino.

## Resiliência

- Sem `VITE_API_BASE_URL`, não há requisição de rede e o catálogo local é usado.
- Em erro HTTP, timeout, resposta inválida ou indisponibilidade da API, o catálogo local permanece intacto.
- A requisição pública usa GET e não envia credenciais administrativas.
- O carregamento remoto não bloqueia a renderização inicial da lista local.
- Metadados remotos só atualizam os campos permitidos; conteúdo editorial detalhado permanece no repositório.

## Estado operacional

A integração de frontend está preparada no código, mas o backend FastAPI ainda não está implantado em produção. Portanto, a sincronização remota só será exercitada em ambiente configurado quando a API pública estiver disponível via HTTPS.
