# Publicando um ambiente de teste (Netlify + Render)

Guia para colocar o site no ar **antes de comprar o domínio**, só para outras
pessoas testarem. Usa apenas planos gratuitos:

- **Frontend** (site + painel): [Netlify](https://netlify.com)
- **Backend** (API) + banco de dados: [Render](https://render.com)

> ⚠️ **Limitações deste ambiente de teste** — não é para uso real ainda:
> - As fotos enviadas (uploads) ficam no disco do servidor do Render, que
>   **não é persistente** no plano gratuito: elas somem a cada novo deploy
>   ou reinício do serviço.
> - O plano gratuito do Render "dorme" depois de um tempo sem uso — a
>   primeira requisição depois disso pode demorar ~1 minuto para responder.
> - O banco Postgres gratuito do Render expira depois de um tempo (a
>   Render avisa por e-mail antes disso acontecer).
>
> Quando o domínio for comprado e for hora de ir para produção de verdade,
> siga as seções 8 e 9 do [`README.md`](./README.md) (Postgres definitivo +
> S3 para as fotos).

## Passo 1 — Colocar o código no GitHub

O código já está preparado (arquivos `netlify.toml` e `render.yaml` na raiz
do projeto) e um repositório Git local já foi iniciado. Falta:

1. Crie um repositório **vazio** em [github.com/new](https://github.com/new)
   (sem README, sem .gitignore — vazio mesmo).
2. Me passe a URL do repositório (ex: `https://github.com/seu-usuario/parachoque-cia.git`)
   que eu conecto e envio o código.
   - Se preferir, você mesmo pode rodar, na raiz do projeto:
     ```bash
     git remote add origin https://github.com/SEU-USUARIO/SEU-REPO.git
     git branch -M main
     git push -u origin main
     ```

## Passo 2 — Backend no Render

1. Crie uma conta em [render.com](https://render.com) (dá para usar login
   do GitHub).
2. No dashboard, clique em **New** → **Blueprint**.
3. Conecte o repositório do GitHub do Passo 1. O Render vai detectar o
   arquivo `render.yaml` automaticamente e propor criar:
   - Um **Web Service** (`parachoque-backend`)
   - Um **banco Postgres** (`parachoque-db`)
4. Clique em **Apply** — o Render cria os dois recursos e já conecta o
   banco à API automaticamente (variável `DATABASE_URL`).
5. O primeiro deploy pode falhar ou ficar incompleto porque faltam duas
   variáveis que só fazem sentido depois — sem problema, ajustamos no
   próximo passo.
6. Quando o deploy terminar, copie a **URL pública** do serviço (algo como
   `https://parachoque-backend.onrender.com`).
7. Em **Environment** (menu do serviço), preencha:
   - `BASE_URL` → a própria URL do passo 6 (ex: `https://parachoque-backend.onrender.com`)
   - `FRONTEND_URL` → a URL do Netlify (só saberemos no Passo 3 — pode
     deixar em branco por enquanto e voltar aqui depois)
   - `SEED_ADMIN_EMAIL` → e-mail do admin de teste (ex: `admin@parachoqueecia.com.br`)
   - `SEED_ADMIN_SENHA` → uma senha de teste (troque depois pelo painel)
   - (opcional) `WHATSAPP_NUMERO`, `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`,
     `FACEBOOK_REDIRECT_URI` se quiser testar essas integrações
8. Clique em **Manual Deploy** → **Deploy latest commit** para aplicar.

## Passo 3 — Frontend no Netlify

1. Crie uma conta em [netlify.com](https://netlify.com) (dá para usar
   login do GitHub).
2. **Add new site** → **Import an existing project** → conecte o mesmo
   repositório do GitHub.
3. O Netlify já vai ler o `netlify.toml` da raiz e configurar sozinho a
   pasta (`frontend`), o comando de build e a pasta de publicação — não
   precisa mexer em nada na tela de configuração.
4. Antes de clicar em **Deploy**, adicione a variável de ambiente:
   - `NEXT_PUBLIC_API_URL` → a URL do backend do Render (Passo 2.6)
5. Clique em **Deploy site**. Ao terminar, copie a URL gerada (algo como
   `https://nome-aleatorio.netlify.app`).

## Passo 4 — Fechar o ciclo

1. Volte no Render (serviço `parachoque-backend` → **Environment**) e
   preencha `FRONTEND_URL` com a URL do Netlify do Passo 3.
2. Clique em **Manual Deploy** → **Deploy latest commit** para aplicar.
3. Pronto — acesse a URL do Netlify. O site institucional, o formulário de
   orçamento e o painel administrativo (`/admin/login`, com o
   `SEED_ADMIN_EMAIL`/`SEED_ADMIN_SENHA` que você definiu) devem funcionar
   de ponta a ponta.

Se algo não funcionar, o primeiro lugar para olhar são os **Logs** do
serviço no Render (erros de build/start) e o console do navegador (erros
de CORS geralmente indicam que `FRONTEND_URL` ou `NEXT_PUBLIC_API_URL`
estão com a URL errada).
