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
3. Revise a prévia: novos registros, slugs já existentes, projetos existentes que serão ativados e itens inválidos.
4. Confirme a sincronização. Slugs existentes no catálogo editorial são atualizados somente no campo `published`, passando a `true` quando ainda estavam em rascunho. Os demais campos, mídias e status editoriais são preservados.
5. Somente novos slugs são criados, sempre com `published=false`. Projetos criados diretamente no painel também continuam como rascunho até publicação manual.

O importador é idempotente por slug. Repetir o mesmo arquivo não duplica registros. O fluxo não exclui projetos ausentes do arquivo. Para slugs existentes, altera exclusivamente o indicador de publicação; não sobrescreve título, descrição, mídias, ferramentas ou status editorial editados diretamente no painel. O processamento é sequencial; se houver falha parcial, o painel informa quais slugs falharam e a execução seguinte pode ser repetida com segurança.

## Mídias e preservação editorial

As imagens importadas por Vite são resolvidas no build e podem receber URLs com hash específicas daquela compilação. Por isso, o exportador não grava essas URLs temporárias no banco e deixa `image_url` e `gallery` vazios. O catálogo editorial público continua responsável pelas imagens e galerias locais; o merge por slug mantém o conteúdo local como fallback. Textos, classificação, ferramentas, disciplinas, estudos de caso, vídeo, código e referências de repositório são exportados quando presentes.

A sincronização ativa apenas os registros já existentes que correspondem ao catálogo editorial público, pois esses projetos já estão visíveis no site. Novos registros permanecem como rascunho. O fluxo não aplica migrations, não acessa Neon diretamente e não altera configurações de Vercel. O arquivo deve ser gerado a partir da branch revisada e carregado pelo painel autenticado.
