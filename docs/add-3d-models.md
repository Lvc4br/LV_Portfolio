# Adicionar modelos 3D — rotina simplificada

## O que você faz
1. Coloque seus arquivos **GLB/GLTF** (preferencialmente GLB) na pasta `public/models/inbox`.
2. Não altere código, catálogo ou arquivos já integrados.
3. Avise no chat quais modelos foram adicionados e, se souber, informe título, descrição, software e imagens de apresentação.

## Integração técnica
- conferir formato, tamanho e estrutura;
- preparar otimização quando possível;
- integrar na página ou galeria apropriada;
- testar lint, testes e build quando o ambiente permitir;
- commit/push e verificar deployment Vercel.

## Regras
- Prefira GLB com texturas incorporadas.
- Evite arquivos acima de 50 MB; avise se forem maiores.
- Não coloque backups, executáveis ou arquivos de origem desnecessários em pastas públicas.
- A pasta inbox é apenas entrada: arquivos nela não são publicados automaticamente.
- Nunca inclua credenciais ou dados pessoais em assets.

## Setup local
Após clonar o repositório, execute no PowerShell:
`powershell -ExecutionPolicy Bypass -File .\setup-portfolio.ps1`
