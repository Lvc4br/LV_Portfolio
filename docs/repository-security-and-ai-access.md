# Segurança do repositório e acesso de IAs — LV Portfolio

## Objetivo

Proteger credenciais, infraestrutura, dados pessoais e operações de produção em um repositório público. O código e os assets versionados podem ser consultados e clonados por qualquer pessoa; a segurança deve partir dessa premissa.

## Estado e modelo de acesso

- O repositório GitHub é **público**, por decisão do autor.
- O site publicado também é público. Tornar o código público não torna segredos ou serviços externos seguros por si só.
- Não armazene tokens, chaves privadas, arquivos `.env`, senhas, credenciais OCI/Neon, dados de contato reais ou configurações administrativas no Git.
- Variáveis `VITE_*` são incorporadas ao bundle do navegador e devem ser tratadas como públicas.
- Segredos operacionais devem existir somente em GitHub Actions Secrets/Environments ou no gerenciador de segredos do ambiente de execução.
- Ferramentas de IA e colaboradores devem receber apenas as permissões necessárias nas integrações externas. A autorização para alterar o código não concede autorização para deploy, migrations ou operações destrutivas.

## Limitações de visibilidade e licença

- Qualquer visitante pode clonar o repositório, ler seu histórico e baixar assets públicos.
- A licença proprietária / declaração All Rights Reserved comunica a reserva de direitos autorais, mas não impede tecnicamente cópias, forks ou downloads. A aplicação de direitos depende da legislação e dos mecanismos legais cabíveis.
- O site público pode ser capturado, reproduzido visualmente ou ter seus assets baixados. Não existe proteção absoluta contra scraping, reprodução visual ou engenharia reversa do frontend.
- Nunca coloque no frontend ou em assets públicos algo cuja confidencialidade seja necessária para a segurança do sistema.

## Configuração recomendada no GitHub

1. Mantenha MFA ativo na conta GitHub.
2. Configure proteção da branch `main`: exigir pull request, checks de CI e impedir force-push/delete, conforme os recursos disponíveis.
3. Revise aplicações GitHub App, OAuth apps, integrações e permissões concedidas à conta.
4. Use GitHub Actions Secrets e Environments para credenciais; exija aprovação para ambientes de produção.
5. Não compartilhe tokens, secrets, chaves, arquivos .env, credenciais ou dados pessoais em issues, PRs, logs ou artefatos.
6. Revise commits, dependências, permissões e workflows antes de aceitar alterações de agentes.
7. Use branches e PRs para mudanças; evite alterações diretas em `main`.
8. Revogue e rotacione imediatamente qualquer segredo que tenha sido publicado ou exposto.

## Política de IA

- A IA deve trabalhar somente nos repositórios e serviços autorizados pelo usuário e nas tarefas solicitadas.
- Não solicitar, imprimir ou copiar secrets para arquivos versionados.
- Preferir alterações em branch e PR, sem editar diretamente `main`.
- Não executar deploy, migrations de produção, provisionamento de infraestrutura ou operações destrutivas sem autorização explícita.
- Verificar diffs, dependências, permissões e resultados de CI antes de integrar alterações.
- A autorização para ler ou modificar o repositório não é autorização para acessar outros sistemas.

## Checklist periódico

- [ ] Nenhum secret, token, arquivo .env ou dado pessoal está versionado.
- [ ] MFA está ativo na conta GitHub.
- [ ] Branch principal protegida (conforme recursos disponíveis).
- [ ] GitHub Actions Secrets e Environments têm permissões mínimas.
- [ ] Pull requests e CI revisados.
- [ ] Dependências e workflows auditados.
- [ ] Integrações externas antigas removidas/revogadas.
- [ ] O bundle público não inclui dados ou configurações confidenciais.
