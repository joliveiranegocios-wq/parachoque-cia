# Guia de uso do painel administrativo — Parachoque & Cia

Este guia é para a equipe da oficina usar o painel do dia a dia. Para
instalação e configuração técnica, veja o [`README.md`](./README.md).

## Acessando o painel

Acesse `SEU_DOMINIO/admin/login` (em desenvolvimento:
`http://localhost:3000/admin/login`) e entre com seu e-mail e senha.

Existem três níveis de acesso:

| Nível | Pode fazer |
|---|---|
| **Funcionário** | Ver orçamentos, atualizar status, enviar fotos antes/depois, ver mensagens de contato |
| **Gerente** | Tudo do Funcionário + gerenciar clientes, redes sociais, depoimentos, catálogo de serviços e configurações da empresa |
| **Administrador** | Tudo do Gerente + criar/gerenciar usuários da equipe |

## Fluxo de um orçamento

1. O cliente solicita um orçamento pelo site (`/orcamento`), anexando até
   5 fotos do dano. Ele recebe um **número de protocolo** (ex:
   `PC-260822-AB12`) para acompanhar o andamento.
2. No painel, vá em **Orçamentos** — a nova solicitação aparece com status
   *Pendente*.
3. Abra o orçamento para:
   - Ver os dados do cliente, veículo e as fotos que ele enviou.
   - Adicionar itens (peças e mão de obra) com seus valores.
   - Preencher o prazo estimado e observações internas (não aparecem para o cliente).
   - Mudar o status conforme o andamento: *Em análise → Aprovado → Em
     execução → Finalizado* (ou *Recusado*, se for o caso).
4. Use **Baixar PDF** ou **Enviar por e-mail** para mandar o orçamento
   formal ao cliente (o e-mail só funciona se o SMTP estiver configurado e
   o cliente tiver informado um e-mail).
5. O cliente pode acompanhar tudo isso em tempo real na página
   `/acompanhar/SEU-PROTOCOLO` do site, incluindo a linha do tempo de status.

## Fotos antes/depois

Em **Fotos antes/depois**:

1. Selecione o orçamento/serviço.
2. Escolha se está enviando uma foto "Antes" ou "Depois" e clique para
   enviar (a foto é redimensionada e comprimida automaticamente).
3. Quando houver ao menos uma foto de cada tipo, você pode **gerar uma
   imagem comparativa** (lado a lado) para postar nas redes sociais.

Quando um orçamento é marcado como **Finalizado** e tem fotos de antes e
depois, ele aparece automaticamente na **Galeria** pública do site.

## Publicando em redes sociais

Antes de usar essa área pela primeira vez, alguém precisa configurar o
Facebook App (veja a seção 5 do `README.md` — isso só precisa ser feito
uma vez, por quem administra o sistema).

Em **Redes sociais**:

1. Clique em **Conectar Facebook/Instagram** e autorize o acesso à Página
   da oficina (isso também conecta a conta comercial do Instagram, se
   estiver vinculada à Página).
2. Em **Nova publicação**: escolha o orçamento de onde vêm as fotos,
   selecione as fotos e as contas de destino, escreva a legenda,
   hashtags e localização.
3. Você pode:
   - **Salvar rascunho** — fica guardado para publicar depois.
   - **Agendar** — defina data/hora e a publicação sai sozinha no horário
     (é preciso que o servidor da API esteja rodando nesse horário).
   - Publicar imediatamente clicando em **Publicar agora** na lista de
     publicações.
4. O histórico mostra o status de cada publicação (rascunho, agendado,
   publicado, erro) e o log detalhado de cada tentativa — útil para saber
   por que uma publicação falhou.

## Outras áreas do painel

- **Clientes**: cadastro e histórico de clientes e veículos.
- **Mensagens de contato**: mensagens enviadas pelo formulário de contato do site.
- **Depoimentos**: cadastre depoimentos de clientes e clique em **Aprovar
  e publicar** para que apareçam na página inicial do site (por padrão,
  um depoimento novo não aparece até ser aprovado).
- **Catálogo de serviços**: adicione, edite ou desative os serviços
  oferecidos (aparecem no site e no formulário de orçamento).
- **Usuários** (só administradores): criar contas para a equipe e definir
  o nível de acesso de cada uma.
- **Configurações**: dados institucionais (telefone, WhatsApp, endereço,
  horário de funcionamento, links de redes sociais) exibidos no site.

## Dúvidas técnicas

Problemas de instalação, configuração de e-mail/WhatsApp/Facebook, ou erros
inesperados: consulte o [`README.md`](./README.md) ou fale com quem
administra o sistema.
