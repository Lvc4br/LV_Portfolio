# Matriz de hospedagem — Luca Toniolo Portfolio

> **Estado operacional — 27/12/2026:** frontend público no GitHub Pages: [https://lvc4br.github.io/LV_Portfolio/](https://lvc4br.github.io/LV_Portfolio/). O workflow `Deploy to GitHub Pages` (execução #346, commit `90933725a1fe942d34bcefe593fa34132595c917`) concluiu build, validações e deploy em 26/12/2026. Vercel não é destino de publicação do frontend. OCI não foi provisionada. API, formulário e dashboard não devem ser considerados operacionais sem os testes de runtime, segurança, persistência e E2E correspondentes.

---

Aplicação estática React + Vite com rotas pré-renderizadas. Após o build, `dist/` pode ser servido por um servidor HTTP estático.

## Arquitetura atual

- **GitHub:** repositório público para código, histórico e automações (visibilidade escolhida pelo autor).
- **GitHub Pages:** publicação pública atual do frontend em [https://lvc4br.github.io/LV_Portfolio/](https://lvc4br.github.io/LV_Portfolio/), via GitHub Actions.
- **Vercel:** não é o destino de publicação do frontend; não usar para substituir o GitHub Pages.
- **Neon:** banco PostgreSQL do backend. A existência do banco não comprova que API, formulário ou painel estejam operacionais.
- **Oracle Cloud Infrastructure (OCI):** destino planejado para o backend, mas VM, DNS, TLS, firewall e deploy ainda não foram provisionados/verificados. Não afirmar que a API está em produção.

## 1. GitHub Pages — publicação atual

O frontend público é publicado em `https://lvc4br.github.io/LV_Portfolio/` pelo workflow `.github/workflows/deploy-github-pages.yml`.

O workflow dispara em push para `main` e também permite execução manual restrita à `main`. Ele configura `VITE_BASE_PATH=/LV_Portfolio/` e `VITE_SITE_URL=https://lvc4br.github.io`, executa `npm ci`, `npm run lint`, `npm test`, `npm run build` e publica o diretório `dist/`.

A execução #346, no commit `90933725a1fe942d34bcefe593fa34132595c917`, concluiu os jobs `build` e `deploy` com sucesso em 26/12/2026. A execução bem-sucedida comprova o deploy do artefato, não a aprovação de QA visual em navegador real.

## 2. Oracle Cloud — migração futura

OCI ainda não está configurada: não há VM provisionada nem domínio/DNS vinculados. Existem dois workflows manuais e independentes: `Deploy to Oracle Cloud` publica o frontend estático; `Deploy Backend to Oracle Cloud` publica os serviços FastAPI. Nenhum deles provisiona a VM, DNS, firewall ou TLS. O código do backend é validado por CI; uma função pública temporária foi implantada na Vercel, mas seu runtime ainda não foi validado; as migrations 0004–0011 seguem pendentes. O deployment privado/OCI ainda não foi realizado. Não execute os workflows de produção até provisionar e proteger a infraestrutura correspondente.

### Preparar a VM

Crie uma VM Ubuntu na OCI. Na VCN / Security List ou Network Security Group, permita TCP:
- 22 apenas do IP de administração, sempre que possível;
- 80 para HTTP;
- 443 para HTTPS.

Instale Nginx e rsync:

```bash
sudo apt update
sudo apt install -y nginx rsync
sudo mkdir -p /var/www/luca-toniolo
sudo chown -R "$USER":"$USER" /var/www/luca-toniolo
```

Copie `deploy/oci/nginx.conf` para `/etc/nginx/sites-available/luca-toniolo`, ajuste `server_name` e ative:

```bash
sudo ln -s /etc/nginx/sites-available/luca-toniolo /etc/nginx/sites-enabled/luca-toniolo
sudo nginx -t
sudo systemctl reload nginx
```

Configure DNS e TLS antes de considerar a VM acessível publicamente e mantenha renovação de certificados.

### Publicar a partir do computador

```bash
npm ci
VITE_BASE_PATH=/ VITE_SITE_URL=https://SEU-DOMINIO npm run build
OCI_SSH_HOST=SEU-IP-OU-DNS OCI_SSH_USER=SEU-USUARIO npm run deploy:oci
```

O script usa SSH com verificação estrita de host e rsync. Não desative `StrictHostKeyChecking`; cadastre a chave verificada em `~/.ssh/known_hosts`. O destino é fixo em `/var/www/luca-toniolo`.

### Publicar pelo GitHub Actions (opcional)

O workflow **Deploy to Oracle Cloud** é manual. Cadastre em Settings → Secrets and variables → Actions:

| Secret | Conteúdo |
|---|---|
| `OCI_SSH_HOST` | IP público ou hostname da VM |
| `OCI_SSH_USER` | usuário SSH de deploy |
| `OCI_SSH_PRIVATE_KEY` | chave privada SSH dedicada |
| `OCI_KNOWN_HOSTS` | linhas verificadas de `known_hosts` |
| `OCI_DEPLOY_PATH` | opcional; deve ser `/var/www/luca-toniolo` |
| `VITE_SITE_URL` | origem HTTPS pública |

O usuário SSH precisa de escrita no diretório de destino. Não use root. Depois de configurar os secrets, execute Actions → Deploy to Oracle Cloud → Run workflow. OCI não é publicada automaticamente a cada push. O deploy da API é separado: configure também o servidor conforme a seção Backend FastAPI, prepare `/opt/luca-portfolio-backend/.env` manualmente e execute Actions → Deploy Backend to Oracle Cloud.

### Backend FastAPI — função temporária na Vercel; host OCI ainda não publicado

O backend usa Docker Compose com serviço one-shot de migração (único consumidor da role proprietária), API pública em `127.0.0.1:8000`, API administrativa separada em `127.0.0.1:8001`, painel estático privado em `127.0.0.1:8082`; A UI administrativa só é acessível por túnel SSH; o Nginx público encaminha somente para a API pública. Os processos de API recebem roles runtime distintas: `portfolio_public` para a vitrine e `portfolio_admin` para operações privadas; a API pública não recebe segredos administrativos. A rede `proxy_ingress` reserva o gateway `172.30.0.1` como proxy confiável do Uvicorn, e o Nginx sobrescreve `X-Forwarded-For` com `$remote_addr` para impedir falsificação do IP do visitante. Antes de publicar, ainda é necessário provisionar uma VM, instalar Docker Engine e o plugin Compose, configurar um proxy reverso com TLS e criar `backend/.env` no servidor. O `.env` deve conter as URLs Neon de runtime/migração, identidade administrativa, hash Argon2 e segredo JWT; nunca deve ser versionado ou enviado ao frontend. A rota `/ready` verifica conectividade com o banco; `/health` verifica somente liveness. O workflow manual `.github/workflows/deploy-oci-backend.yml` publica o diretório `backend/` em `/opt/luca-portfolio-backend`, sem copiar `.env`, e só conclui quando `http://127.0.0.1:8000/ready` responde na VM. Ele pressupõe VM, Docker/Compose, usuário SSH dedicado, arquivo `.env` preparado manualmente, Nginx, DNS e TLS já configurados. O exemplo de proxy está em `deploy/oci/nginx-api.conf.example`. A porta 8000 é acessível somente pelo proxy reverso local; 8001 (admin) nunca deve ser exposta publicamente. A administração deve ser acessada por túnel SSH para `127.0.0.1:8001`, sem DNS ou proxy público. O site público não inclui login nem painel administrativo. As rotas de administração foram retiradas da API pública e movidas para um serviço FastAPI separado, acessível somente por túnel SSH. O formulário exige confirmação do aviso de privacidade; a API registra data/hora UTC e versão do aviso junto à mensagem. As migrações `0002_contact_consent` e `0003_autoincrement_ids` já foram aplicadas ao Neon `main`; registram a confirmação do aviso e corrigem IDs sem sequence default no schema existente. O formulário do frontend permanece desabilitado (`VITE_CONTACT_ENABLED=false`) até a API, persistência, rate limiting e fluxo ponta a ponta serem validados. Não existe fallback para Getform ou outro provedor. A publicação do frontend no GitHub Pages não publica nem valida a API; a origem pública do frontend deverá ser incluída em `CORS_ORIGINS` somente quando a integração for retomada e testada. O backend não deve ser considerado operacional até executar smoke tests externos com HTTPS.

## 3. Vercel — destino anterior do frontend

O Vercel não é o destino atual de publicação do site. Não promover deployments nem alterar o endereço público para Vercel. O backend/API, se houver deployments nesse provedor, deve ser tratado como serviço separado e não como hospedagem do frontend.

## Variáveis de build

- `VITE_BASE_PATH`: prefixo. `/LV_Portfolio/` para GitHub Pages; `/` somente em hospedagem na raiz, quando explicitamente configurada.
- `VITE_SITE_URL`: origem sem barra final, usada em canonical, Open Graph, sitemap e robots.
- `VITE_NEXO_COLLECT_URL` e `VITE_NEXO_SITE_ID`: opcionais; endpoint HTTPS externo do Nexo. Não são segredos, pois variáveis `VITE_` ficam públicas.
- Não inclua chaves privadas, tokens ou credenciais OCI em variáveis `VITE_`.

A biblioteca 3D usa IndexedDB local; não existe sincronização automática entre dispositivos ou provedores. O formulário permanece desabilitado enquanto a API própria não passar pelos gates de validação. Mantenha backups do repositório e da VM separadamente.

## Checklist de validação

- [ ] Home abre com HTTPS e sem recursos 404.
- [ ] Abrir diretamente `/work`, `/work/3d`, `/work/code`, um estudo de caso, `/biblioteca-3d`, `/curriculo` e `/privacidade`.
- [ ] Navegação interna, voltar/avançar e recarregar uma rota funcionam.
- [ ] Modelos GLB e imagens carregam.
- [ ] Formulário/API: validar separadamente somente após os gates de backend e autorização de teste.
- [ ] Sitemap, robots.txt e URLs canônicas apontam para o domínio publicado.
- [ ] Verificar mobile, desktop, impressão do currículo e logs do servidor.

Build e deploy automatizado não substituem QA em navegador real.
