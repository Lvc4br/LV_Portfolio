# Runbook de provisionamento — OCI Object Storage

Status: **preparado; nenhuma alteração foi aplicada na OCI**.

Este roteiro provisiona somente o armazenamento dos modelos 3D. Ele não cria VM, não altera DNS/TLS, não aplica migrations no Neon e não executa deploy. Preencha os identificadores reais no console OCI antes de executar qualquer etapa.

## 1. Decisões e limites

- Região: a mesma região da VM que executará o backend (confirmar no tenancy).
- Dois buckets dedicados e distintos: `lv-portfolio-ingest-prod` (privado) e `lv-portfolio-public-prod` (publicação; nomes sugeridos, confirmar disponibilidade).
- Ingestão: `NoPublicAccess` permanentemente.
- Publicação: `NoPublicAccess` durante a preparação; `ObjectReadWithoutList` somente após revisão e teste.
- Escrita: somente pela identidade de instância OCI da VM do backend.
- Listagem: nunca pública.
- Autenticação do backend: Instance Principals; não criar nem armazenar API keys OCI.
- Prefixos usados pelo backend: `models/`, `projects/` e `media/`. O fluxo atual de upload aceita GLB em `models/`.

## 2. Pré-requisitos

Antes de começar, confirmar:

- [ ] Compartimento OCI de produção e região escolhidos.
- [ ] VM de backend criada e com Instance Principals habilitado (ainda não existe neste projeto).
- [ ] OCID exato da VM disponível para a regra do Dynamic Group.
- [ ] Nome/namespace do Object Storage confirmados.
- [ ] Domínio final de assets definido (preferir domínio próprio/CDN; não inventar hostname).
- [ ] Política de backup, retenção e custo aprovada.

Não cole OCIDs sensíveis, tokens ou credenciais em commits, issues ou frontend. OCIDs não são senhas, mas mantenha a configuração operacional no ambiente privado.

## 3. Criar os dois buckets separados

No OCI Console, repita o procedimento para dois buckets independentes:

**Ingestão (`lv-portfolio-ingest-prod`)** — `NoPublicAccess` permanentemente.

**Publicação (`lv-portfolio-public-prod`)** — `NoPublicAccess` até a validação final; depois pode receber `ObjectReadWithoutList`.

Para cada bucket, no OCI Console:

1. Abra **Storage → Object Storage & Archive Storage → Buckets**.
2. Selecione o compartimento de produção.
3. Crie o bucket correspondente ao papel acima, com nome distinto.
4. Use o storage tier Standard inicialmente.
5. Defina **Emit Object Events** como desabilitado, salvo necessidade futura documentada.
6. Defina **Public Access** como **No Public Access**.
7. Não habilite Auto-Tiering ou replicação sem estimativa de custo e requisito explícito.
8. Registre namespace, região e nome exato do bucket no inventário privado de infraestrutura.

Não reutilize buckets de outros projetos. O bucket de ingestão nunca deve permitir leitura anônima. O bucket de publicação só recebe arquivos por promoção explícita da API privada; todo objeto nele é considerado público para quem conhece a chave. As chaves aleatórias não são controle de acesso.

## 4. Dynamic Group de privilégio mínimo

Depois que a VM existir:

1. Em **Identity & Security → Domains → Dynamic Groups**, crie um grupo dedicado, por exemplo `lv-portfolio-backend-prod`.
2. Use uma regra que corresponda somente ao OCID da VM de backend. Não use regra ampla para todo o compartimento quando uma instância específica for suficiente.
3. Revise a regra e confirme que nenhuma outra VM entra no grupo.

Exemplo conceitual da regra (substituir pelo OCID real da instância):

```text
instance.id = '<INSTANCE_OCID>'
```

## 5. Política IAM

Crie uma policy no compartimento apropriado, associada ao Dynamic Group acima. A permissão deve ficar restrita ao bucket pelo filtro `target.bucket.name`.

Exemplo de policy (substituir o nome real do Dynamic Group, compartimento e bucket):

```text
Allow dynamic-group lv-portfolio-backend-prod to manage objects in compartment <COMPARTMENT_NAME> where target.bucket.name = 'lv-portfolio-ingest-prod'
Allow dynamic-group lv-portfolio-backend-prod to manage objects in compartment <COMPARTMENT_NAME> where target.bucket.name = 'lv-portfolio-public-prod'
```

As duas regras limitam o acesso aos buckets usados pelo fluxo. O backend precisa criar/ler/excluir objetos no bucket privado e ler do bucket privado, criar/ler/excluir no bucket público durante a promoção e compensação. Não conceda `manage buckets`, `manage all-resources` ou acesso a outros buckets. Antes de produção, valide a policy com a ferramenta IAM Policy Simulator/diagnóstico disponível na tenancy e confirme o escopo de cada operação.

## 6. Teste de identidade antes de abrir leitura pública

Na VM, com Instance Principals configurado:

1. Execute um teste controlado com um objeto temporário no prefixo `models/`.
2. Confirme upload e HEAD.
3. Confirme exclusão do objeto de teste.
4. Tente listar o bucket e confirme que o backend não precisa dessa permissão.
5. Tente escrever em outro bucket e confirme negação.
6. Remova o objeto de teste.

Não use o PlayDate.glb como primeiro teste de permissão; use um arquivo GLB pequeno e não publicado.

## 7. Habilitar leitura pública sem listagem

Somente para o bucket `lv-portfolio-public-prod`, quando o hostname de assets e a política de publicação estiverem definidos:

1. Altere o bucket para **ObjectReadWithoutList**.
2. Confirme que um objeto conhecido pode ser obtido por HTTPS sem autenticação.
3. Confirme que a listagem do bucket continua negada.
4. Confirme que PUT/DELETE anônimos continuam negados.
5. Nunca habilite leitura pública no bucket de ingestão. Não armazene rascunhos, arquivos privados ou uploads pendentes no bucket público.

O conteúdo publicado no portfólio é público por definição. Não suba rascunhos, dados pessoais ou material licenciado sem autorização.

## 8. Limite de upload no Nginx

O backend limita o arquivo GLB a `MAX_MODEL_UPLOAD_BYTES=104857600` (100 MiB). O exemplo `deploy/oci/nginx-api.conf.example` configura `client_max_body_size 110m` para permitir o arquivo dentro do limite da API e reservar margem para o envelope multipart. O valor do proxy precisa ser maior que o limite do arquivo no backend; se um deles for reduzido/aumentado, revisar o outro em conjunto. O limite do Nginx não substitui a validação de tamanho em stream feita pela API.

Antes de publicar, validar a configuração com `nginx -t` e testar um upload controlado abaixo do limite máximo, confirmando que o proxy não retorna HTTP 413 e que a API ainda rejeita arquivos acima de 100 MiB.

## 9. CORS e entrega de arquivos

**Atenção: o OCI Object Storage padrão retorna cabeçalhos CORS fixos; eles não são editáveis pelo cliente.** Portanto, não planeje uma allowlist de origens diretamente no bucket. Antes de integrar o viewer, consulte os cabeçalhos reais do endpoint/namespace/região escolhido.

A documentação/FAQ da Oracle informa que a API nativa do Object Storage, a API compatível com Amazon S3 e a API Swift retornam cabeçalhos CORS fixos. Se a política de segurança exigir restringir origens, use um CDN ou proxy controlado na frente dos objetos e configure a allowlist nesse componente. Não confunda CORS com controle de acesso: CORS não impede clientes fora do navegador de baixar objetos públicos.

Validar com uma requisição real:

- GET do GLB retorna 200.
- Uma requisição com `Range: bytes=0-1023` retorna 206 e `Content-Range` coerente.
- HEAD retorna o tamanho esperado.
- Os cabeçalhos CORS efetivamente retornados permitem o carregamento pela origem web escolhida.
- O navegador consegue carregar o GLB via Three.js sem erro de CORS.
- O endpoint não expõe listagem do bucket.

Se os cabeçalhos nativos não atenderem à integração, não tente contornar alterando metadados do bucket: coloque um CDN/proxy compatível com CORS na frente e teste novamente.

## 10. Variáveis privadas do serviço admin-api

Configurar somente em `/opt/luca-portfolio-backend/.env`, com permissão `0600`, depois que bucket e hostname forem confirmados:

```dotenv
OCI_REGION=<OCI_REGION>
OCI_STORAGE_NAMESPACE=<OBJECT_STORAGE_NAMESPACE>
OCI_INGEST_BUCKET=lv-portfolio-ingest-prod
OCI_PUBLIC_BUCKET=lv-portfolio-public-prod
OCI_PUBLIC_BASE_URL=https://<ASSET_HOSTNAME>
MAX_MODEL_UPLOAD_BYTES=104857600
```

O hostname deve apontar somente para o bucket público ou CDN escolhido, sem barra final. O backend envia uploads para o bucket privado e promove o arquivo ao bucket público somente na ativação, conferindo tamanho e SHA-256. Não adicionar essas variáveis ao frontend nem a workflows públicos. A API administrativa usa Instance Principals; não configurar `OCI_CONFIG_FILE`, private key ou API key.

## 11. Teste de aceite com PlayDate.glb

Depois de:
- migrations 0004–0010 revisadas, validadas por CI e aplicadas em janela de manutenção explicitamente autorizada;
- VM, Instance Principal, bucket, IAM, CORS e hostname validados;
- backend implantado e admin acessível somente por túnel SSH;

executar:

1. Criar o registro de modelo PlayDate e uma versão GLB pela API administrativa.
2. Fazer upload do arquivo final `PlayDate.glb`.
3. Confirmar status `ready`, tamanho e SHA-256 retornados pelo backend.
4. Ativar a versão.
5. Confirmar GET/HEAD público, Range/206 e ausência de listagem.
6. Carregar o modelo na página Three.js e validar materiais, texturas embutidas, escala, câmera e controles.
7. Confirmar que uma nova versão não substitui o objeto anterior e que rollback para versão anterior funciona.
8. Registrar os resultados e custos estimados.

## 12. Rollback e resposta a falhas

- Se o acesso público estiver incorreto, voltar o bucket para `NoPublicAccess` até corrigir a configuração.
- Se o upload falhar, manter a versão fora de `ready`; não ativar manualmente.
- Se um objeto ficar órfão após falha de limpeza, registrar a object key e removê-lo por rotina administrativa auditada após confirmar que não está ativo.
- Se a policy estiver ampla, revogá-la e recriá-la com filtro do bucket e Dynamic Group restrito à VM.
- Não apagar objetos ativos como procedimento de rollback. Primeiro ativar uma versão anterior ou retirar o modelo da vitrine.

## Estado em 29/11/2026

- Adapter OCI, fluxo de upload GLB, validação estrutural, buckets separados e promoção: integrados à `main` pelo PR #40 (`90628f69b60e72cc952db8859a04219d03be3e1d`).
- Backend CI do commit integrado à `main`: concluído com sucesso, incluindo testes, migrations em banco efêmero, integração PostgreSQL 16, validação Compose e build Docker.
- VM, buckets, Dynamic Group, policy IAM, CORS, hostname/CDN e deploy do backend: não provisionados.
- Migrations 0004–0009: versionadas e validadas em PostgreSQL efêmero pelo CI; a versão confirmada no Neon principal continua `0003_autoincrement_ids`. Não aplicar sem revisão e autorização explícita.
- Teste real com OCI e carregamento do PlayDate.glb: pendentes.


## 13. Acesso administrativo exclusivamente por túnel SSH

A configuração atual do Compose mantém `admin-api` em `127.0.0.1:8001` no host e somente na rede interna `backend_services`. Não adicionar essa porta ao proxy público, balanceador, firewall de entrada ou DNS público.

Após a VM existir e o backend estar implantado, o acesso operacional deve ser feito a partir da máquina autorizada do operador:

```bash
ssh -N -L 8001:127.0.0.1:8001 <USUARIO_SSH>@<HOST_OU_IP_DA_VM>
```

Com o túnel ativo, o cliente administrativo local pode acessar `http://127.0.0.1:8001`. O tráfego SSH deve usar chave individual, autenticação forte e regras de firewall restritas; não habilitar login SSH por senha nem acesso SSH irrestrito à internet.

Verificações obrigatórias antes de considerar o acesso pronto:

1. Confirmar no host que a porta 8001 está vinculada somente a `127.0.0.1` (`ss -lntp`).
2. Confirmar que o proxy Nginx não possui `location` ou upstream para `admin-api:8001`.
3. Confirmar que a porta 8001 não está liberada em regras de firewall/security list.
4. Confirmar acesso administrativo apenas com túnel SSH e login com senha + TOTP/recovery.
5. Confirmar que a API pública não oferece rotas administrativas e que `/docs`, `/redoc` e `/openapi.json` não estão publicados no serviço admin.
6. Fechar o túnel ao terminar a sessão e registrar operações administrativas no log de auditoria.

Não abrir a porta 8001 para facilitar testes. Não usar encaminhamento reverso ou proxy público como alternativa ao túnel SSH.


## 14. Reconciliação de objetos e versões não ativas

O upload grava primeiro no bucket privado, valida o tamanho e só então marca a versão como `ready` no banco. A ativação publica uma cópia no bucket público e valida tamanho/SHA-256 antes de atualizar a versão ativa. Falhas conhecidas antes do início do commit permitem limpeza compensatória; depois que o commit começa, tanto no upload quanto na ativação, o serviço preserva o objeto em caso de resultado ambíguo para evitar apagar bytes que talvez já estejam referenciados no banco.

A troca de versão não deve ser tratada como exclusão automática da versão anterior. Versões inativas podem continuar armazenadas no bucket público, e objetos também podem ficar órfãos quando uma limpeza compensatória falha. Até existir um processo automatizado e testado de reconciliação, manter retenção conservadora.

A função `reconcile_object_inventory` em `backend/app/storage.py` fornece classificação determinística e não destrutiva (`orphan_private`, `orphan_public`, `missing_private`, `missing_public`). O adaptador OCI implementa `list_bucket_objects` com paginação e leitura somente. O endpoint privado `GET /api/v1/admin/storage/reconciliation` consulta os dois buckets e as versões `ready` no banco, exigindo sessão administrativa. Todas as versões prontas são consideradas referências privadas; cópias públicas de todas as versões prontas também são retidas para preservar rollback, não apenas a versão ativa. O endpoint não exclui nem altera objetos e ainda não possui agendamento automático. Quando a versão possui tamanho e SHA-256 registrados, o diagnóstico compara o tamanho informado pelo inventário e calcula SHA-256 lendo os bytes reais de cada cópia privada e pública. Divergências aparecem em `size_mismatch_private/public` e `checksum_mismatch_private/public`; versões sem hash registrado aparecem em `checksum_unavailable`. A leitura integral para hash pode gerar tráfego e latência proporcionais ao tamanho e à quantidade de versões, portanto executar sob demanda e fora de horários de publicação.\n\nProcedimento operacional de reconciliação (manual, com backup e aprovação):

1. Obter inventário de versões no banco, incluindo `storage_key`, `is_active`, `processing_status`, tamanho e SHA-256.
2. Obter inventário de objetos nos buckets privado e público por meio de credencial operacional restrita; não habilitar listagem pública.
3. Comparar as chaves e classificar cada objeto como ativo, versão inativa retida, upload pendente, objeto sem registro ou objeto com metadados divergentes.
4. Nunca excluir uma chave referenciada por qualquer versão ativa.
5. Não excluir automaticamente versões inativas: confirmar política de retenção, janela de rollback, referências externas e backup antes da decisão.
6. Para objetos sem registro, aguardar uma janela de segurança, confirmar ausência de operação em andamento e registrar a evidência antes de remover.
7. Para objeto público divergente, retirar o modelo da vitrine ou bloquear leitura pública antes de qualquer correção destrutiva.
8. Registrar operador, horário, bucket, object key, motivo, hash e resultado de cada ação.

Critérios para automatizar futuramente: dry-run obrigatório, paginação, limite de objetos por execução, lock/lease contra publicação simultânea, allowlist de prefixos, exclusão idempotente, trilha de auditoria e teste de restauração. Não implementar um coletor de lixo que apague objetos somente por ausência momentânea no banco.

**Limite atual:** a reconciliação é procedimento documentado, não uma rotina automática implementada. Não executar exclusão em produção antes de política de retenção e backup aprovados.
