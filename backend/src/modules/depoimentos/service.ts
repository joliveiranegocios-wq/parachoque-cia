import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { AtualizarDepoimentoInput, CriarDepoimentoInput } from "./schema";

export function listarAprovados() {
  return prisma.depoimento.findMany({ where: { aprovado: true }, orderBy: { createdAt: "desc" } });
}

export function listarTodos() {
  return prisma.depoimento.findMany({ orderBy: { createdAt: "desc" } });
}

export function criarDepoimento(input: CriarDepoimentoInput) {
  return prisma.depoimento.create({ data: input });
}

export async function atualizarDepoimento(id: string, input: AtualizarDepoimentoInput) {
  const depoimento = await prisma.depoimento.findUnique({ where: { id } });
  if (!depoimento) throw AppError.notFound("Depoimento");
  return prisma.depoimento.update({ where: { id }, data: input });
}

export async function removerDepoimento(id: string) {
  const depoimento = await prisma.depoimento.findUnique({ where: { id } });
  if (!depoimento) throw AppError.notFound("Depoimento");
  await prisma.depoimento.delete({ where: { id } });
}
