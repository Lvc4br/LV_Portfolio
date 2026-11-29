# Começar no Windows (automático)

O bootstrap `bootstrap-portfolio.ps1` instala/verifica Git e Node.js, clona o repositório público, instala as dependências e inicia o site local. Não exige autenticação para clonar; autentique-se no GitHub apenas se for enviar alterações.

1. Baixe o script: https://github.com/Lvc4br/LV_Portfolio/blob/main/bootstrap-portfolio.ps1
2. Na página do script, clique em **Raw**, salve como `bootstrap-portfolio.ps1`.
3. Abra PowerShell na pasta do arquivo e execute:
   `powershell -ExecutionPolicy Bypass -File .\bootstrap-portfolio.ps1`
4. Se o Git/Node forem instalados nessa primeira execução, feche e abra o PowerShell e rode novamente.

O projeto é clonado em `%USERPROFILE%\LV_Portfolio`. Os arquivos de modelos ficam em `public/models/inbox` (entrada) e `public/models/optimized` (preparados para integração). Não publique nem mova para a produção sem a integração/revisão.
