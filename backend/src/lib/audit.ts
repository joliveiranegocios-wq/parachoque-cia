import { prisma } from "./prisma";

interface RegistrarAuditoriaParams {
  userId?: string | null;
  acao: string;
  entidade: string;
  entidadeId?: string | null;
  detalhes?: string | null;
}

// Grava um evento de auditoria. Usado em ações críticas: login, mudança de
// status de orçamento, exclusões, publicações em redes sociais.
export async function registrarAuditoria(params: RegistrarAuditoriaParams): Promise<void> {
  await prisma.auditLog.create({
    data: {
      userId: params.userId ?? null,
      acao: params.acao,
      entidade: params.entidade,
      entidadeId: params.entidadeId ?? null,
      detalhes: params.detalhes ?? null,
    },
  });
}
