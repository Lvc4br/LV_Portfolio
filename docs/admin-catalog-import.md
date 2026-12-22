# Importação do catálogo editorial para o painel privado

## Fonte e exportação

A fonte editorial continua sendo `src/data/projects.js`. Para gerar um arquivo de intercâmbio atualizado, execute na raiz do repositório:

```bash
npm run catalog:export
```

O comando usa o carregador SSR do Vite para resolver os módulos do catálogo e grava `backend/catalog/source-catalog.json`. O arquivo gerado não é um segredo nem é incluído automaticamente no build público. Gere-o novamente sempre que o catálogo editorial mudar.

## Revisão e importação

1. Entre no painel privado e abra **Projetos e estudos**.
2. Selecione **Importar catálogo local** e escolha `backend/catalog/source-catalog.json`.
3. Revise a prévia: novos registros, slugs já existentes e itens inválidos.
4. Confirme a importação. Somente novos slugs são criados; slugs existentes são ignorados, nunca sobrescritos.
5. Cada registro é gravado com `published=false`. A publicação continua sendo uma decisão editorial manual.

O importador é idempotente por slug. Repetir o mesmo arquivo não duplica registros. O fluxo não exclui projetos ausentes do arquivo e não atualiza registros existentes, evitando sobrescrever edições feitas diretamente no painel. O processamento é sequencial; se houver falha parcial, o painel informa quais slugs falharam e a execução seguinte pode ser repetida com segurança.

## Mídias e preservação editorial

As imagens importadas por Vite são resolvidas no build e podem receber URLs com hash específicas daquela compilação. Por isso, o exportador não grava essas URLs temporárias no banco e deixa `image_url` e `gallery` vazios. O catálogo editorial público continua responsável pelas imagens e galerias locais; o merge por slug mantém o conteúdo local como fallback. Textos, classificação, ferramentas, disciplinas, estudos de caso, vídeo, código e referências de repositório são exportados quando presentes.

A importação nunca publica projetos, não aplica migrations, não acessa Neon diretamente e não altera configurações de Vercel. O arquivo deve ser gerado a partir da branch revisada e carregado pelo painel autenticado.
