# Parachoque & Cia — Site institucional + sistema interno

Aplicação completa para a oficina Parachoque & Cia (Campinas/SP): site
institucional público, captação e gestão de orçamentos, upload de fotos
antes/depois e publicação automática em Facebook/Instagram, tudo com um
painel administrativo (backoffice) com login e permissões.

O projeto é um monorepo com duas pastas independentes:

```
backend/    API em Node.js + TypeScript + Express + Prisma (SQLite em dev)
frontend/   Site + painel administrativo em Next.js (App Router) + Tailwind
```

Não é necessário ter domínio ou banco de dados externo para rodar
localmente — tudo funciona em `localhost` com SQLite. As instruções para
trocar para PostgreSQL e um domínio real na produção estão no fim deste
arquivo.

## 1. Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou superior
- npm (instalado junto com o Node.js)

Não é necessário instalar PostgreSQL, Docker ou qualquer outro serviço
para desenvolvimento — o backend usa SQLite por padrão.

## 2. Rodando o backend (API)

```bash
cd backend
npm install
cp .env.example .env
```

Abra o arquivo `backend/.env` e ajuste os valores — pelo menos troque
`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` e `SEED_ADMIN_SENHA` por valores
próprios (não use os valores de exemplo em produção).

Crie o banco de dados e aplique as migrações:

```bash
npx prisma migrate dev --name init
```

Isso também roda automaticamente o **seed**, que cria:
- O catálogo inicial de serviços (funilaria, pintura, polimento, vitrificação, higienização).
- Um usuário administrador com o e-mail/senha definidos em `SEED_ADMIN_EMAIL` / `SEED_ADMIN_SENHA` no `.env`.
- A configuração padrão da empresa (nome, telefone, horário...).

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

A API sobe em `http://localhost:3333`. A documentação interativa (Swagger)
fica em `http://localhost:3333/api/docs`.

## 3. Rodando o frontend (site + painel)

Em outro terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

O site sobe em `http://localhost:3000`. O painel administrativo fica em
`http://localhost:3000/admin/login` — use o e-mail/senha do usuário admin
criado pelo seed.

**Troque a senha do admin no primeiro acesso** através da tela
"Usuários" (menu lateral do painel).

## 4. Estrutura do backend

```
backend/
  prisma/schema.prisma   Modelo de dados completo (todas as tabelas)
  prisma/seed.ts         Dados iniciais (admin, catálogo de serviços)
  src/config/            Variáveis de ambiente validadas (zod) e Swagger
  src/lib/                Infra: Prisma client, storage, e-mail, PDF,
                          processamento de imagem (Sharp), JWT, Facebook Graph API
  src/middlewares/        Autenticação, permissões por papel, rate limit, upload
  src/modules/            Um módulo por domínio (auth, clientes, veiculos,
                          servicos, orcamentos, fotos, galeria, contato,
                          depoimentos, configuracao, dashboard, usuarios, social)
                          — cada um com routes.ts / controller.ts / service.ts / schema.ts
```

### Armazenamento de imagens

As fotos (anexos de orçamento, antes/depois) são salvas em
`backend/uploads/`, processadas com Sharp (redimensionadas e comprimidas)
antes de gravar. O acesso a esse armazenamento passa por um adapter
(`src/lib/storage.ts`) — hoje só existe o driver `local`. Para usar Amazon
S3 no futuro, basta implementar um `S3StorageDriver` que satisfaça a mesma
interface (`save`, `read`, `remove`, `publicUrl`) e trocar
`STORAGE_DRIVER=s3` no `.env`; nenhum outro código precisa mudar.

### Testes

```bash
cd backend
npm test
```

Os testes usam um banco SQLite isolado (`prisma/test.db`), criado e
destruído automaticamente a cada execução — não tocam no `dev.db`.

## 5. Publicação em redes sociais (Facebook/Instagram)

A oficina ainda não tinha contas comerciais no momento em que este projeto
foi criado, então a integração está pronta para uso mas só funciona depois
de configurar um Facebook App:

1. Crie um app em [developers.facebook.com](https://developers.facebook.com/apps/).
2. Adicione os produtos **Facebook Login** e **Instagram Graph API**.
3. Em "Configurações básicas", copie o **App ID** e o **App Secret** para
   `FACEBOOK_APP_ID` e `FACEBOOK_APP_SECRET` no `backend/.env`.
4. Em "Facebook Login → Configurações", adicione
   `http://localhost:3333/api/admin/social/facebook/callback` como URI de
   redirecionamento OAuth válido (troque `localhost:3333` pelo domínio real
   em produção).
5. Reinicie o backend e, no painel, vá em **Redes sociais → Conectar
   Facebook/Instagram**. É preciso ser administrador da Página do Facebook
   e ter uma conta comercial do Instagram vinculada a ela.

Publicações agendadas são verificadas a cada minuto por um agendador
(`node-cron`) que roda dentro do próprio processo do backend — por isso o
backend precisa ficar rodando continuamente em produção (não use hospedagem
serverless para ele).

## 6. Segurança — o que já está implementado

- Senhas com bcrypt (12 rounds); nunca armazenadas em texto puro.
- Autenticação JWT com access token de curta duração + refresh token em
  cookie httpOnly, com rotação e revogação (tabela `RefreshToken`).
- Permissões por papel (`ADMIN`, `GERENTE`, `FUNCIONARIO`) nas rotas administrativas.
- `helmet`, CORS restrito ao domínio do frontend, `express-rate-limit` nos
  formulários públicos (orçamento, contato) e no login.
- Validação de todas as entradas com `zod`.
- Upload de arquivos limitado por tipo MIME (JPG/PNG/WEBP) e tamanho máximo.
- Log de auditoria (`AuditLog`) em login, mudanças de status de orçamento,
  uploads de foto e publicações em redes sociais.
- Variáveis sensíveis sempre via `.env` (nunca hardcoded no código).

Antes de ir para produção: habilite HTTPS (certificado SSL) na frente da
API e do site, e configure backup automático do banco de dados.

## 7. Preparando para o domínio final

Tudo no código lê `BASE_URL`, `FRONTEND_URL` e `NEXT_PUBLIC_API_URL` das
variáveis de ambiente — não há domínio fixo em lugar nenhum. Quando o
domínio `parachoqueecia.com.br` (ou outro) for registrado:

1. No `backend/.env`: troque `BASE_URL` e `FRONTEND_URL` pelas URLs reais.
2. No `frontend/.env.local` (ou nas variáveis de ambiente da hospedagem):
   troque `NEXT_PUBLIC_API_URL` pela URL real da API.
3. Atualize a URI de redirecionamento do Facebook App (passo 4 da seção 5).
4. Se o e-mail (SMTP) e o número de WhatsApp ainda não estiverem
   configurados, preencha `SMTP_*` e `WHATSAPP_NUMERO` no backend.

## 8. Migrando de SQLite para PostgreSQL (produção)

O schema já foi desenhado para ser compatível com Postgres sem mudanças de
código. Para migrar:

1. Provisione um banco Postgres (ex: Railway, Render, Supabase, Neon, ou
   uma instância própria).
2. Em `backend/prisma/schema.prisma`, troque:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. No `.env` de produção, defina `DATABASE_URL` no formato
   `postgresql://usuario:senha@host:5432/parachoque?schema=public`.
4. Rode `npx prisma migrate deploy` para aplicar as migrações no novo banco.
5. Rode o seed uma vez (`npm run prisma:seed`) para criar o admin e o
   catálogo de serviços iniciais.

## 9. Sugestões de hospedagem

- **Backend**: um serviço que mantenha o processo sempre rodando (o
  agendador de publicações depende disso) — Railway, Render ou uma VPS.
- **Frontend**: Vercel (ideal para Next.js) ou Netlify.
- **Banco de dados**: Postgres gerenciado (Neon, Supabase, Railway) ou
  self-hosted.
- **Imagens**: sistema de arquivos local funciona bem no início; migre
  para Amazon S3 (via o storage adapter, seção 4) se o volume crescer.

## 10. Deliverables deste projeto

- Código-fonte completo (backend + frontend), comentado em português nos
  pontos não óbvios.
- `backend/.env.example` e `frontend/.env.example` com todas as variáveis
  necessárias documentadas.
- Migrações e seed do banco (`backend/prisma/migrations`, `backend/prisma/seed.ts`).
- Documentação da API em Swagger/OpenAPI (`http://localhost:3333/api/docs`).
- [`GUIA_ADMIN.md`](./GUIA_ADMIN.md): guia de uso do painel administrativo para a equipe.
- [`DEPLOY.md`](./DEPLOY.md): passo a passo para publicar um ambiente de teste gratuito (Netlify + Render) antes de comprar o domínio.
