import { prisma } from "../../lib/prisma";

interface FiltroPeriodo {
  dataInicio?: Date;
  dataFim?: Date;
}

export async function obterResumo(filtro: FiltroPeriodo) {
  const where = {
    ...(filtro.dataInicio || filtro.dataFim
      ? {
          createdAt: {
            ...(filtro.dataInicio && { gte: filtro.dataInicio }),
            ...(filtro.dataFim && { lte: filtro.dataFim }),
          },
        }
      : {}),
  };

  const [porStatus, finalizados, ultimosOrcamentos, mensagensNaoLidas] = await Promise.all([
    prisma.orcamento.groupBy({ by: ["status"], where, _count: { _all: true } }),
    prisma.orcamento.findMany({ where: { ...where, status: "FINALIZADO" } }),
    prisma.orcamento.findMany({
      where,
      include: { cliente: true, veiculo: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.contatoMensagem.count({ where: { lida: false } }),
  ]);

  const faturamento = finalizados.reduce((soma, o) => soma + o.valorPecas + o.valorMaoDeObra, 0);

  return {
    totalOrcamentos: porStatus.reduce((soma, item) => soma + item._count._all, 0),
    porStatus: Object.fromEntries(porStatus.map((item) => [item.status, item._count._all])),
    servicosConcluidos: finalizados.length,
    faturamento,
    ultimosOrcamentos,
    mensagensNaoLidas,
  };
}
