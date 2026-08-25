import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { registrarAuditoria } from "../../lib/audit";
import { publicarFotoNaPagina, publicarNoInstagram } from "../../lib/facebookGraph";
import { AtualizarPublicacaoInput, CriarPublicacaoInput } from "./schema";

const INCLUDE_PUBLICACAO = {
  fotos: { include: { foto: true } },
  plataformas: { include: { socialAccount: true } },
  logs: { orderBy: { createdAt: "desc" as const } },
};

function montarLegendaCompleta(legenda: string, hashtags: string, localizacao: string): string {
  const partes = [legenda];
  if (hashtags) partes.push(hashtags);
  if (localizacao) partes.push(`📍 ${localizacao}`);
  return partes.join("\n\n");
}

export function listarPublicacoes() {
  return prisma.publicacao.findMany({
    include: INCLUDE_PUBLICACAO,
    orderBy: { createdAt: "desc" },
  });
}

export async function obterPublicacao(id: string) {
  const publicacao = await prisma.publicacao.findUnique({ where: { id }, include: INCLUDE_PUBLICACAO });
  if (!publicacao) throw AppError.notFound("Publicação");
  return publicacao;
}

export async function criarPublicacao(input: CriarPublicacaoInput, userId: string) {
  const status = input.salvarComoRascunho ? "RASCUNHO" : input.agendadoPara ? "AGENDADO" : "RASCUNHO";

  const publicacao = await prisma.publicacao.create({
    data: {
      legenda: input.legenda,
      hashtags: input.hashtags,
      localizacao: input.localizacao,
      agendadoPara: input.agendadoPara ? new Date(input.agendadoPara) : null,
      status,
      criadoPorId: userId,
      fotos: { create: input.fotoIds.map((fotoId, ordem) => ({ fotoId, ordem })) },
      plataformas: { create: input.socialAccountIds.map((socialAccountId) => ({ socialAccountId })) },
    },
    include: INCLUDE_PUBLICACAO,
  });

  return publicacao;
}

export async function atualizarPublicacao(id: string, input: AtualizarPublicacaoInput) {
  const publicacao = await obterPublicacao(id);
  if (publicacao.status === "PUBLICADO") {
    throw AppError.badRequest("Não é possível editar uma publicação já publicada.");
  }

  return prisma.publicacao.update({
    where: { id },
    data: {
      ...(input.legenda !== undefined && { legenda: input.legenda }),
      ...(input.hashtags !== undefined && { hashtags: input.hashtags }),
      ...(input.localizacao !== undefined && { localizacao: input.localizacao }),
      ...(input.agendadoPara !== undefined && {
        agendadoPara: input.agendadoPara ? new Date(input.agendadoPara) : null,
        status: input.agendadoPara ? "AGENDADO" : "RASCUNHO",
      }),
    },
    include: INCLUDE_PUBLICACAO,
  });
}

export async function removerPublicacao(id: string) {
  await obterPublicacao(id);
  await prisma.publicacao.delete({ where: { id } });
}

// Executa a publicação de fato nas plataformas selecionadas. Usada tanto
// pelo endpoint "publicar agora" quanto pelo agendador (node-cron).
export async function executarPublicacao(id: string): Promise<void> {
  const publicacao = await obterPublicacao(id);
  if (publicacao.status === "PUBLICADO") return;

  await prisma.publicacao.update({ where: { id }, data: { status: "PUBLICANDO" } });

  const legendaCompleta = montarLegendaCompleta(publicacao.legenda, publicacao.hashtags, publicacao.localizacao);
  const imagemPrincipal = publicacao.fotos[0]?.foto.url;

  if (!imagemPrincipal) {
    await prisma.publicacao.update({ where: { id }, data: { status: "ERRO" } });
    throw AppError.badRequest("Publicação sem foto associada.");
  }

  let algumaFalhou = false;

  for (const plataforma of publicacao.plataformas) {
    const conta = plataforma.socialAccount;
    try {
      let externalPostId: string;

      if (conta.plataforma === "FACEBOOK") {
        const resultado = await publicarFotoNaPagina({
          pageId: conta.contaExternaId,
          pageAccessToken: conta.accessToken,
          imageUrl: imagemPrincipal,
          caption: legendaCompleta,
        });
        externalPostId = resultado.id;
      } else {
        const resultado = await publicarNoInstagram({
          igUserId: conta.contaExternaId,
          accessToken: conta.accessToken,
          imageUrl: imagemPrincipal,
          caption: legendaCompleta,
        });
        externalPostId = resultado.id;
      }

      await prisma.publicacaoPlataforma.update({
        where: { id: plataforma.id },
        data: { publicadoEm: new Date(), externalPostId },
      });
      await prisma.publicacaoLog.create({
        data: { publicacaoId: id, plataforma: conta.plataforma, sucesso: true, mensagem: `Publicado (${externalPostId})` },
      });
    } catch (erro) {
      algumaFalhou = true;
      const mensagem = erro instanceof Error ? erro.message : "Erro desconhecido ao publicar.";
      await prisma.publicacaoLog.create({
        data: { publicacaoId: id, plataforma: conta.plataforma, sucesso: false, mensagem },
      });
    }
  }

  await prisma.publicacao.update({
    where: { id },
    data: { status: algumaFalhou ? "ERRO" : "PUBLICADO" },
  });

  await registrarAuditoria({
    acao: "PUBLICAR_REDE_SOCIAL",
    entidade: "Publicacao",
    entidadeId: id,
    detalhes: algumaFalhou ? "Concluído com falhas" : "Concluído com sucesso",
  });
}
