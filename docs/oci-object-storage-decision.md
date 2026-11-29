# Decisão: OCI Object Storage para assets públicos 3D

Status: adapter e fluxo de upload implementados; infraestrutura OCI ainda não provisionada.

## Decisão de acesso

Os modelos que aparecem na vitrine são conteúdo deliberadamente público. A arquitetura-alvo será:

- Escrita privada, exclusivamente pelo backend administrativo autenticado na OCI por Instance Principals.
- Leitura pública de objetos sem permissão de listar o bucket (ObjectReadWithoutList).
- Sem URLs pré-autenticadas (PAR) para leitura normal do catálogo: PAR é uma credencial temporária, não uma URL pública estável.
- O frontend recebe URL estável do objeto publicado e o Three.js carrega GLB/GLTF diretamente do Object Storage.
- Nunca disponibilizar credenciais OCI ou permissão de escrita no navegador.

A proteção deve impedir escrita e enumeração do bucket, não esconder assets que o próprio portfólio publicou.

## Requisitos de provisionamento

1. Criar bucket privado de ingestão e bucket público de publicação, sempre distintos.
2. Criar política IAM de privilégio mínimo para Dynamic Group da VM, limitada aos dois buckets necessários.
3. Habilitar leitura pública sem listagem somente quando o domínio/ambiente de produção estiver pronto.
4. Verificar os cabeçalhos CORS fixos do endpoint OCI; se não atenderem à origem/headers exigidos, usar CDN/proxy com CORS configurável.
5. Testar suporte a Range/206 Partial Content para arquivos grandes.
6. Preferir domínio próprio/CDN quando disponível.
7. Configurar namespace, nomes dos dois buckets, região e endpoint público no ambiente privado. Não armazenar chaves OCI. A API nativa OCI Object Storage retorna cabeçalhos CORS fixos, não editáveis pelo cliente.

## Upload e validação

- Receber arquivo pela API administrativa privada.
- Escrever em diretório temporário com limite de tamanho e nome aleatório.
- Validar cabeçalho GLB 2.0, chunk JSON e ausência de referências externas em buffers/imagens, tamanho e SHA-256.
- Gerar object key no servidor com UUID.
- Fazer upload multipart pelo OCI SDK UploadManager; confirmar objeto com HEAD e comparar tamanho.
- Somente após validação a versão pode mudar para ready.
- Arquivos publicados são imutáveis; novas versões usam novas object keys.
- Excluir temporários em finally, inclusive em falhas.

O endpoint administrativo multipart está integrado ao adapter: o servidor gera a object key, valida GLB, calcula SHA-256, envia o objeto, confirma o tamanho com HEAD e só então marca a versão como `ready`. A ativação é separada e serializada por bloqueio da linha do modelo. Testes automatizados usam armazenamento simulado; o teste ponta a ponta com OCI real continua pendente.

## Limites e segurança

- Definir MAX_MODEL_UPLOAD_BYTES com base nos assets e recursos reais da VM.
- GLB é o formato inicial recomendado por ser um único arquivo. GLTF externo exige validar e reescrever referências a texturas/buffers para impedir path traversal, URLs remotas e SSRF.
- Não aceitar URL arbitrária para importar modelos.
- Bucket sem listagem ou escrita pública.
- Não armazenar binários em PostgreSQL/JSONB.

## Estado atual

- Neon guarda metadados e histórico de versões.
- Adapter OCI implementado com testes simulados, incluindo cobertura de upload multipart, HEAD, exclusão, chaves inválidas, falha de upload e divergência de tamanho.
- Bucket, Dynamic Group, IAM policy, domínio/CDN e CORS pendentes.
- Endpoint multipart, validação GLB e ativação de versões implementados na branch; validação ponta a ponta com OCI real pendente.
- Migrations 0004 e 0005 no branch, ainda não aplicadas ao Neon principal.


## Runbook de provisionamento

O código implementa upload somente no bucket privado de ingestão e promoção explícita ao bucket público na ativação, com conferência de tamanho e SHA-256. O roteiro operacional está em [oci-object-storage-runbook.md](./oci-object-storage-runbook.md). Ele descreve dois buckets distintos, Dynamic Group restrito à VM, policy IAM limitada a ambos, habilitação posterior de leitura sem listagem somente no bucket público, validação de CORS/Range e teste final com PlayDate.glb. Nenhuma etapa do roteiro foi executada na OCI.
