# Arquitetura backend — LV Portfolio

**Status:** proposta de evolução; não descreve funcionalidades já implantadas.

## Objetivo
Evoluir o portfólio de uma SPA com catálogo local para uma aplicação full-stack administrável, sem comprometer a experiência visual existente nem o site público.

## Arquitetura-alvo
- **Frontend:** React + Vite; Three.js para experiências 3D.
- **API:** Python + FastAPI, REST, versionada em `/api/v1`.
- **Banco:** PostgreSQL (Neon inicialmente considerado).
- **Armazenamento de mídia:** imagens, vídeos, GLB/GLTF e thumbnails; não armazenar binários grandes diretamente em tabelas.
- **Infraestrutura:** Vercel para apresentação no estágio atual; Oracle Cloud (OCI) como opção futura, não implantada.
- **Containers:** Docker para padronizar backend e serviços.
- **CI/CD:** GitHub Actions para lint, testes, build, migrações verificadas e, futuramente, deploy.
- **Documentação:** OpenAPI/Swagger, decisões arquiteturais (ADR) e guias operacionais.

## Domínios funcionais
1. **Projetos/CMS:** criar, editar, ordenar, publicar, despublicar e arquivar projetos; tags, categorias, descrição, links e mídia.
2. **Biblioteca 3D:** cadastro de modelos, arquivo/URL, thumbnail, formatos, dimensões/metadata, versão, status e relação com projetos. Uploads devem ser validados e limitados.
3. **Contato:** endpoint para envio, persistência, status (novo, lido, respondido, arquivado), prevenção de spam e notificação opcional. Não armazenar dados além do necessário.
4. **Admin:** painel privado para conteúdo, modelos, mensagens, métricas e configurações. Autorização validada no servidor.
5. **Analytics:** métricas agregadas e minimizadas; evitar coletar conteúdo de formulário, dados sensíveis ou identificadores desnecessários.
6. **Skills/tecnologias:** conteúdo administrável, com categorias, níveis e links.

## API proposta
- `GET /api/v1/projects` — lista pública de projetos publicados.
- `GET /api/v1/projects/{slug}` — detalhe público.
- `GET /api/v1/models` — catálogo público de modelos autorizados.
- `GET /api/v1/models/{id}` — detalhe do modelo.
- `GET /api/v1/skills` — habilidades públicas.
- `POST /api/v1/contact` — enviar mensagem, com validação e mitigação de spam.
- Rotas administrativas — CRUD e upload, protegidas por autenticação e autorização.

Respostas devem usar esquema consistente, validação, paginação quando aplicável, códigos HTTP apropriados e logs sem dados sensíveis. A API deve publicar Swagger/OpenAPI em ambiente de desenvolvimento ou protegê-lo conforme a política de produção.

## Segurança e operação
- Admin: autenticação segura, menor privilégio e autorização no backend.
- Upload: allowlist de formatos, limite de tamanho, validação do conteúdo, nomes gerados, armazenamento segregado e análise contra conteúdo malicioso quando viável.
- Segredos: nunca em código, repositório, frontend ou variáveis `VITE_`; usar secrets de ambiente/gerenciador.
- Banco: migrações versionadas, backups e acesso por credenciais com escopo mínimo.
- API: CORS restritivo, rate limiting, validação, prevenção de abuso e TLS.
- Analytics: minimização, retenção definida e transparência.
- CI: checks automatizados; não executar scripts ou conteúdo de contribuições sem revisão.
- Logs: evitar tokens, senhas, dados pessoais e conteúdo completo de mensagens.

## Etapas de implantação
1. Documentar e validar a arquitetura e necessidades.
2. Criar backend FastAPI, configuração, health check e testes.
3. Definir esquema/migrações e conectar PostgreSQL.
4. Implementar API pública para projetos e integrar frontend.
5. Implementar biblioteca de mídia/3D.
6. Implementar admin e autenticação.
7. Implementar contato e anti-spam.
8. Analytics minimizado, testes de segurança, CI/CD e deployment.
9. Revisar custos, backups, monitoramento e recuperação.

## Estrutura sugerida
```
backend/
  app/
    api/
    core/
    models/
    schemas/
    services/
    repositories/
    main.py
  tests/
  Dockerfile
  requirements.txt
docs/
  architecture-backend.md
  repository-security-and-ai-access.md
```

Esta estrutura é uma proposta: a implementação deve ser gradual, respeitando a estrutura atual do frontend e evitando migração desnecessária.
