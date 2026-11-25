# Matriz de hospedagem — Luca Toniolo Portfolio

O projeto é uma aplicação estática React + Vite com rotas pré-renderizadas. Não exige Node.js em produção: depois do build, o conteúdo de `dist/` pode ser servido por um servidor HTTP estático.

## Estratégia recomendada

- **Principal — Oracle Cloud Infrastructure (OCI):** VM Ubuntu + Nginx, domínio próprio e HTTPS. Dá controle sobre o servidor, custos e configuração.
- **Alternativa — Vercel:** integração Git e previews convenientes. O arquivo `vercel.json` encaminha rotas para `index.html`.
- **Espelho — GitHub Pages:** publicação estática pelo GitHub Actions, sem servidor para administrar.

As três opções usam o mesmo repositório e os mesmos fontes. Cada ambiente recebe seu próprio build para que os caminhos e URLs canônicas estejam corretos.

## 1. Oracle Cloud — produção principal

### Preparar a VM

Crie uma VM Ubuntu na OCI. Na VCN / Security List ou Network Security Group, permita entrada TCP:
- 22 apenas do seu IP de administração, sempre que possível;
- 80 para HTTP;
- 443 para HTTPS.

Conecte por SSH e instale o Nginx:

```bash
sudo apt update
sudo apt install -y nginx rsync
sudo mkdir -p /var/www/luca-toniolo
sudo chown -R "$USER":"$USER" /var/www/luca-toniolo
```

Copie `deploy/oci/nginx.conf` para `/etc/nginx/sites-available/luca-toniolo`, ajuste `server_name` para seu domínio e ative:

```bash
sudo ln -s /etc/nginx/sites-available/luca-toniolo /etc/nginx/sites-enabled/luca-toniolo
sudo nginx -t
sudo systemctl reload nginx
```

O arquivo serve os arquivos estáticos, prioriza páginas pré-renderizadas e mantém fallback para as rotas da SPA. Configure DNS A/AAAA do domínio para o IP público da VM. Depois, instale um certificado TLS (por exemplo, Certbot com o plugin Nginx) e mantenha a renovação automática habilitada.

### Publicar a partir do computador

No repositório, gere o build e envie os arquivos:

```bash
npm ci
VITE_BASE_PATH=/ VITE_SITE_URL=https://SEU-DOMINIO npm run build
OCI_SSH_HOST=SEU-IP-OU-DNS OCI_SSH_USER=SEU-USUARIO npm run deploy:oci
```

O script usa SSH com verificação estrita de host e rsync. Por segurança, não desative `StrictHostKeyChecking`; cadastre a chave pública do servidor em `~/.ssh/known_hosts`. O destino padrão é `/var/www/luca-toniolo`; pode ser alterado com `OCI_DEPLOY_PATH`. O diretório de destino deve ser exclusivo do site porque a sincronização usa `rsync --delete`.

### Publicar pelo GitHub Actions (opcional)

O workflow **Deploy to Oracle Cloud** é manual. Cadastre em Settings → Secrets and variables → Actions:

| Secret | Conteúdo |
|---|---|
| `OCI_SSH_HOST` | IP público ou hostname da VM |
| `OCI_SSH_USER` | usuário SSH de deploy |
| `OCI_SSH_PRIVATE_KEY` | chave privada SSH dedicada |
| `OCI_KNOWN_HOSTS` | linha(s) verificadas de `known_hosts` para a VM |
| `OCI_DEPLOY_PATH` | opcional; padrão `/var/www/luca-toniolo` |
| `VITE_SITE_URL` | origem HTTPS pública, por exemplo `https://portfolio.seudominio.com` |

O usuário SSH precisa ter permissão de escrita no diretório de destino. Não use a conta root para deploy. Depois de configurar os secrets, execute Actions → Deploy to Oracle Cloud → Run workflow. Nenhuma publicação OCI ocorre automaticamente a cada push.

## 2. Vercel

O projeto já contém `vercel.json` com rewrite para `index.html`. Importe o repositório na Vercel e mantenha:
- Root Directory: `./`;
- Build Command: `npm run build`;
- Output Directory: `dist`;
- Install Command: `npm ci`;
- `VITE_BASE_PATH=/`;
- `VITE_SITE_URL=https://SEU-DOMINIO` (ou o domínio Vercel).

Não é necessário manter servidor próprio. O formulário Getform continua independente da plataforma. A integração Vercel Web Analytics só oferece coleta no ambiente Vercel.

## 3. GitHub Pages

O workflow `.github/workflows/deploy-github-pages.yml` compila com:
- `VITE_BASE_PATH=/LV_Portfolio/`;
- `VITE_SITE_URL=https://lvc4br.github.io`.

As páginas conhecidas são pré-renderizadas em diretórios próprios, permitindo abrir links diretos sem depender de regras de rewrite do servidor. O workflow publica somente a branch `main`; a execução manual também é bloqueada fora de `main` por condição nos dois jobs, evitando que um dispatch acidental publique uma branch de trabalho.

Ativação inicial:
1. Abra Settings → Pages no repositório.
2. Em Build and deployment, selecione **GitHub Actions** como Source.
3. Integre as alterações à `main`.
4. Acompanhe Actions → Deploy to GitHub Pages.

Endereço esperado: `https://lvc4br.github.io/LV_Portfolio/`.

## Variáveis e limites

- `VITE_BASE_PATH`: prefixo público do site. `/` para domínio na raiz; `/LV_Portfolio/` para GitHub Pages deste repositório.
- `VITE_SITE_URL`: origem pública sem barra final, usada em canonical, Open Graph, sitemap e robots.
- `VITE_NEXO_COLLECT_URL` e `VITE_NEXO_SITE_ID`: opcionais; endpoint HTTPS externo do Nexo. Nunca são segredos, pois variáveis `VITE_` ficam públicas no bundle.
- Não inclua chaves privadas, tokens ou credenciais OCI em variáveis `VITE_`.

O conteúdo da biblioteca 3D é local ao navegador (IndexedDB); não existe sincronização automática entre dispositivos ou provedores. O formulário Getform depende do serviço externo. Backups do repositório e da VM devem ser mantidos separadamente.

## Checklist de validação após cada primeira publicação

- [ ] Home abre com HTTPS e sem recursos 404.
- [ ] Abrir diretamente `/work`, `/work/3d`, `/work/code`, um estudo de caso, `/biblioteca-3d`, `/curriculo` e `/privacidade`.
- [ ] Navegação interna, voltar/avançar e recarregar uma rota funcionam.
- [ ] Modelos GLB e imagens carregam.
- [ ] Formulário envia para Getform e a mensagem chega ao destinatário.
- [ ] Sitemap, robots.txt e URLs canônicas apontam para o domínio publicado.
- [ ] Verificar mobile, desktop, impressão do currículo e logs do servidor.

O build e o deploy automatizado não substituem esse QA em navegador real.
