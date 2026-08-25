import crypto from "crypto";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { registrarAuditoria } from "../../lib/audit";
import {
  listarPaginasDoUsuario,
  montarUrlAutorizacao,
  obterTokenLongaDuracao,
  trocarCodigoPorToken,
} from "../../lib/facebookGraph";

// Estados de OAuth em memória (dev). Em produção com múltiplas instâncias,
// trocar por um store compartilhado (Redis) — aqui mantemos simples.
const estadosPendentes = new Map<string, { userId: string; criadoEm: number }>();

export function gerarUrlConexaoFacebook(userId: string): string {
  const state = crypto.randomBytes(16).toString("hex");
  estadosPendentes.set(state, { userId, criadoEm: Date.now() });
  return montarUrlAutorizacao(state);
}

export async function processarCallbackFacebook(code: string, state: string) {
  const pendente = estadosPendentes.get(state);
  if (!pendente) throw AppError.badRequest("Estado de autorização inválido ou expirado.");
  estadosPendentes.delete(state);

  const { access_token: shortLivedToken } = await trocarCodigoPorToken(code);
  const { access_token: userToken, expires_in } = await obterTokenLongaDuracao(shortLivedToken);
  const expiresAt = expires_in ? new Date(Date.now() + expires_in * 1000) : null;

  const paginas = await listarPaginasDoUsuario(userToken);

  const contasCriadas = [];
  for (const pagina of paginas) {
    const contaFacebook = await prisma.socialAccount.upsert({
      where: { plataforma_contaExternaId: { plataforma: "FACEBOOK", contaExternaId: pagina.id } },
      update: { nomeConta: pagina.name, accessToken: pagina.access_token, ativo: true, expiresAt },
      create: {
        plataforma: "FACEBOOK",
        nomeConta: pagina.name,
        contaExternaId: pagina.id,
        accessToken: pagina.access_token,
        conectadoPorId: pendente.userId,
        expiresAt,
      },
    });
    contasCriadas.push(contaFacebook);

    if (pagina.instagram_business_account) {
      const contaInstagram = await prisma.socialAccount.upsert({
        where: {
          plataforma_contaExternaId: {
            plataforma: "INSTAGRAM",
            contaExternaId: pagina.instagram_business_account.id,
          },
        },
        update: { nomeConta: `${pagina.name} (Instagram)`, accessToken: pagina.access_token, ativo: true, expiresAt },
        create: {
          plataforma: "INSTAGRAM",
          nomeConta: `${pagina.name} (Instagram)`,
          contaExternaId: pagina.instagram_business_account.id,
          accessToken: pagina.access_token,
          conectadoPorId: pendente.userId,
          expiresAt,
        },
      });
      contasCriadas.push(contaInstagram);
    }
  }

  await registrarAuditoria({
    userId: pendente.userId,
    acao: "CONECTAR_REDE_SOCIAL",
    entidade: "SocialAccount",
    detalhes: `${contasCriadas.length} conta(s) conectada(s)`,
  });

  return contasCriadas;
}

export function listarContas() {
  return prisma.socialAccount.findMany({ where: { ativo: true }, orderBy: { plataforma: "asc" } });
}

export async function desconectarConta(id: string) {
  const conta = await prisma.socialAccount.findUnique({ where: { id } });
  if (!conta) throw AppError.notFound("Conta");
  await prisma.socialAccount.update({ where: { id }, data: { ativo: false } });
}
