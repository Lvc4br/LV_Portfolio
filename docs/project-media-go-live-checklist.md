# Biblioteca de mídia — checklist de prontidão para produção

## Tipos e limites aplicados pelo servidor

| Tipo | Formatos | Limite padrão | Teto absoluto |
|---|---|---:|---:|
| Imagens | JPEG, PNG, WebP, AVIF | 15 MiB | 25 MiB |
| Vídeos | MP4, WebM | 150 MiB | 150 MiB |
| Modelos 3D | GLB 2.0 | 100 MiB | 150 MiB |
| Documentos | PDF | 30 MiB | 50 MiB |
| Downloads | ZIP | 100 MiB | 150 MiB |

Os limites podem ser reduzidos ou ajustados pelas variáveis `MAX_PROJECT_*_UPLOAD_BYTES`, sem ultrapassar os tetos absolutos. O backend valida extensão, MIME, assinatura, tamanho, estrutura GLB e SHA-256. O upload inicial fica privado; publicação exige ação administrativa explícita e projeto publicado.

## Infraestrutura Vercel Blob

- [x] Store privado `lv-portfolio-ingest` provisionado em `gru1`.
- [x] Store público `lv-portfolio-public` provisionado em `gru1`.
- [x] Token privado conectado ao projeto administrativo.
- [x] Token público provisionado como secret somente no projeto administrativo/Production.
- [x] Limite preventivo de 850.000.000 bytes somados entre os stores.
- [x] Upload inicial direto ao Blob privado com token temporário limitado por path, tipo, tamanho e validade.
- [x] Multipart em partes de 8 MiB para arquivos acima de 100 MB.
- [x] Publicação privada→pública executada server-side com verificação de tamanho e SHA-256.
- [x] Rewrites same-origin `/media/*` para o Blob público.
- [ ] E2E real de upload e publicação para todos os tipos de arquivo no preview protegido.
- [ ] Testar HTTP Range real para vídeo e GLB no caminho same-origin/CDN.
- [ ] Verificar reconciliação com objetos reais e recuperação de falha parcial de exclusão.
- [ ] Monitorar Blob Observability e transferência mensal; a franquia Hobby inclui 1 GB de armazenamento, 10 GB de transferência, 10.000 operações simples e 2.000 avançadas. O limite da aplicação não impede consumo por outros projetos da conta.

Não configurar CORS de bucket OCI nem Dynamic Groups para este fluxo. O navegador usa same-origin; os tokens Blob permanecem no servidor. O fluxo OCI legado de versões de modelos continua desabilitado na Vercel.

## Publicação editorial do catálogo

- [x] Confirmado: os 26 registros importados no Neon permanecem em rascunho; nenhum foi publicado automaticamente.
- [ ] Revisar individualmente cada registro antes de publicação. Não publicar em massa projetos sem validação editorial/autorizações.

## Banco de dados e ativação

- Aplicar em ordem `0013_project_media_library` e `0014_project_featured` antes de habilitar a biblioteca de mídia e o controle dos destaques da Home.
- A API pública expõe somente slugs e estado de publicação para impedir que projetos gerenciados e despublicados reapareçam pelo catálogo estático local.


1. [x] Migration `0013_project_media_library` passa em CI PostgreSQL: upgrade, grants, consistência ORM, downgrade e reaplicação.
2. [ ] Criar e validar backup restaurável do Neon principal e plano de rollback.
3. [ ] Obter aprovação específica para a janela de migration no branch principal.
4. [ ] Aplicar `0013_project_media_library` com role owner/migration isolada; nunca com `portfolio_admin`.
5. [ ] Verificar grants: runtime `portfolio_admin` com privilégios mínimos na tabela privada; `portfolio_public` somente SELECT na view `public_project_media`; sem SELECT direto na tabela privada.
6. [ ] Confirmar que `/admin/config.js` habilita a biblioteca após detectar o schema e que o painel permanece fail-closed antes da migration.
7. [ ] Testar projeto em rascunho: nenhum arquivo pode ser publicado nem aparecer na API pública.
8. [ ] Testar projeto publicado: publicar um arquivo por tipo, verificar hash, URL same-origin, visualização e download.
9. [ ] Testar exclusão de imagem de capa/galeria, vídeo principal, GLB principal e miniatura associada; falhas de storage devem ocultar o item e permitir retry.
10. [ ] Executar reconciliação e confirmar ausência de objetos órfãos ou referências quebradas.

## Comportamento e riscos conhecidos

- Vídeos são servidos como enviados; não há transcodificação, ABR ou geração automática de thumbnails. Validar MP4/WebM e Range em navegadores reais.
- GLB é validado estruturalmente e não pode referenciar recursos externos. A miniatura é um registro de imagem associado ao ID do modelo.
- PDF e ZIP não são extraídos pelo servidor. A publicação deve permanecer restrita a arquivos confiáveis enviados pelo administrador; uma etapa antimalware/quarentena é recomendada antes de aceitar uploads de terceiros.
- A página pública combina os campos legados de capa/galeria com os novos ativos publicados. Vídeo principal e GLB principal são ligados ao projeto na publicação.
- A revisão `0013_project_media_library` ainda não foi aplicada no Neon principal; portanto, a biblioteca permanece desabilitada em produção. O build do painel não deve tentar aplicar migrations automaticamente.
- Nenhum deployment de produção é autorizado por este checklist. A aprovação da migration e a aprovação do deployment são decisões separadas.
