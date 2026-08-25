import { prisma } from "../../lib/prisma";

// Monta a galeria pública de antes/depois: só entram orçamentos finalizados
// que tenham pelo menos uma foto "antes" e uma "depois".
export async function listarGaleria(tipoServicoSlug?: string) {
  const orcamentos = await prisma.orcamento.findMany({
    where: {
      status: "FINALIZADO",
      fotos: { some: {} },
      ...(tipoServicoSlug && {
        servicos: { some: { tipoServico: { slug: tipoServicoSlug } } },
      }),
    },
    include: {
      fotos: { orderBy: { createdAt: "asc" } },
      servicos: { include: { tipoServico: true } },
      veiculo: { select: { marca: true, modelo: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return orcamentos
    .map((orcamento) => {
      const fotoAntes = orcamento.fotos.find((f) => f.tipo === "ANTES");
      const fotoDepois = orcamento.fotos.find((f) => f.tipo === "DEPOIS");
      if (!fotoAntes || !fotoDepois) return null;

      return {
        id: orcamento.id,
        veiculo: orcamento.veiculo,
        servicos: orcamento.servicos.map((s) => s.tipoServico.nome),
        fotoAntes: fotoAntes.url,
        fotoDepois: fotoDepois.url,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
}
