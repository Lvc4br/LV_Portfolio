# Integração do catálogo público de projetos

## Contrato consumido

O frontend consulta `GET /api/v1/projects` usando a origem configurada em `VITE_API_BASE_URL`. O contrato atual do backend retorna registros publicados com:

- `id`: identificador numérico do registro.
- `slug`: identificador público estável.
- `title`: título.
- `description`: descrição.
- `category`: categoria.
- `image_url`: URL pública opcional da imagem.
- `published`: estado de publicação.

O frontend valida o formato da resposta e aceita somente registros publicados, com ID, slug e título válidos. Imagens só são aceitas por HTTPS (ou HTTP em localhost no desenvolvimento), sem credenciais embutidas.

## Estratégia de sincronização

O catálogo local continua sendo a fonte completa de estrutura e fallback. A API sobrepõe apenas título, descrição, categoria e imagem de projetos cujo `slug` já corresponde a um ID local.

A sincronização **não** cria cartões para slugs desconhecidos, nem inventa área, situação, ferramentas, especialidades, galeria, arquitetura ou estudo de caso. O schema atual do backend ainda não fornece esses campos. Para cadastrar projetos inteiramente novos pela área administrativa será necessária uma evolução futura do contrato e do modelo de dados, com migration revisada, backup e autorização antes de qualquer aplicação no Neon principal.

## Resiliência

- Sem `VITE_API_BASE_URL`, não há requisição de rede e o catálogo local é usado.
- Em erro HTTP, timeout, resposta inválida ou indisponibilidade da API, o catálogo local permanece intacto.
- A requisição pública usa GET e não envia credenciais administrativas.
- O carregamento remoto não bloqueia a renderização inicial da lista local.
- Metadados remotos só atualizam os campos permitidos; conteúdo editorial detalhado permanece no repositório.

## Estado operacional

A integração de frontend está preparada no código, mas o backend FastAPI ainda não está implantado em produção. Portanto, a sincronização remota só será exercitada em ambiente configurado quando a API pública estiver disponível via HTTPS.
