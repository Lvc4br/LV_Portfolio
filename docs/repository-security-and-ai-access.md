# Segurança do repositório e acesso de IAs — LV Portfolio

## Objetivo
Manter o código-fonte, histórico e materiais de desenvolvimento privados, permitindo que ferramentas de IA e colaboradores autorizados trabalhem mediante acesso explícito, sem confundir acesso ao código com acesso ao site publicado.

## Estado e modelo de acesso
- O repositório GitHub deve permanecer **Private**.
- A aplicação publicada pode continuar pública no Vercel; a visibilidade do site não torna o repositório público.
- IAs conectadas ao GitHub atuam por meio da conta, aplicativo ou integração autorizada pelo usuário. Não existe uma configuração universal no GitHub que permita acesso exclusivo a “IAs” e bloqueie todas as pessoas: o controle depende das identidades e permissões concedidas.
- Não conceder acesso amplo a agentes, integrações ou pessoas sem necessidade.
- Preferir acesso read-only quando a IA apenas precisa analisar; conceder write apenas a ferramentas que realmente precisam modificar arquivos. Admin é reservado ao proprietário.
- Revogar acessos e tokens quando deixar de usar uma integração.

## Limitação importante
Um usuário ou integração com permissão de leitura de um repositório privado pode, em geral, copiar, clonar ou exportar o conteúdo que consegue ler. A visibilidade privada reduz o acesso público, mas não impede cópia por um colaborador autorizado. Não há mecanismo confiável para garantir que uma IA, pessoa ou serviço com acesso de leitura não retenha ou reproduza partes do código.

## Configuração recomendada no GitHub
1. Confirme que o repo está Private (Settings → General → Danger Zone → Change repository visibility).
2. Em Settings → Collaborators (ou Manage access), mantenha somente colaboradores necessários.
3. Revise aplicações GitHub App instaladas, OAuth apps, integrações e permissões da conta.
4. Ative autenticação multifator (MFA) na conta GitHub.
5. Configure regras de proteção de branch para `main`: exigir pull request, checks de CI e impedir force-push/delete, conforme os recursos disponíveis na conta.
6. Não compartilhe tokens, secrets, chaves, arquivos .env, credenciais, dados pessoais ou arquivos sensíveis.
7. Revise commits, dependências, permissões e workflows antes de aceitar alterações de agentes.
8. Use PRs, diffs, testes e revisão humana; evite autorizar agentes a publicar ou executar comandos de produção sem supervisão.

## Política de IA
- A IA deve trabalhar somente no repositório autorizado e nas tarefas solicitadas.
- Não solicitar nem expor secrets. Se um secret aparecer, revogar/rotacionar.
- Preferir alterações em branch e PR, sem editar diretamente `main`.
- Não executar código, comandos, workflows ou scripts introduzidos pela IA sem revisão.
- Verificar mudanças, testes, dependências e permissões antes de aprovar.
- A autorização para ler o repo não é autorização para deploy, acesso a outros sistemas ou operações destrutivas.

## Proteção contra cópia
- Repositório privado: principal controle técnico contra acesso anônimo.
- Licença: sem licença aberta explícita, o copyright padrão não concede permissão geral para reutilização; consulte um profissional se desejar enforcement formal. Uma declaração de direitos autorais/uso reservado é aviso, não controle técnico.
- O site público pode ser copiado visualmente, capturado ou ter assets baixados. Nenhuma proteção absoluta contra scraping, reprodução visual ou engenharia reversa do frontend é possível.
- Não publicar segredos ou dados que dependam de serem ocultos no frontend. Código de SPA, assets e modelos enviados ao navegador são acessíveis aos visitantes.
- Manter conteúdo proprietário, ferramentas internas, configurações e dados sensíveis fora do bundle público.

## Checklist periódico
- [ ] Repositório permanece privado.
- [ ] Colaboradores e aplicações autorizados são conhecidos.
- [ ] MFA está ativo.
- [ ] Secrets e tokens não estão versionados.
- [ ] Branch principal protegida (conforme recursos disponíveis).
- [ ] Pull requests e CI revisados.
- [ ] Integrações antigas removidas/revogadas.
- [ ] Publicação não inclui arquivos internos ou dados sensíveis.
