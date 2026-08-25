import cron from "node-cron";
import { prisma } from "../../lib/prisma";
import { logger } from "../../lib/logger";
import { executarPublicacao } from "./publicacaoService";

// Roda a cada minuto verificando publicações agendadas cujo horário chegou.
// Requer que o processo do backend fique rodando continuamente — em produção,
// usar um serviço sempre ativo (não serverless) ou mover isso para um worker
// dedicado caso o volume de publicações cresça.
export function iniciarAgendadorDePublicacoes(): void {
  cron.schedule("* * * * *", async () => {
    const pendentes = await prisma.publicacao.findMany({
      where: { status: "AGENDADO", agendadoPara: { lte: new Date() } },
    });

    for (const publicacao of pendentes) {
      try {
        await executarPublicacao(publicacao.id);
        logger.info(`Publicação agendada executada: ${publicacao.id}`);
      } catch (erro) {
        logger.error(`Falha ao executar publicação agendada ${publicacao.id}`, erro);
      }
    }
  });

  logger.info("Agendador de publicações em redes sociais iniciado.");
}
