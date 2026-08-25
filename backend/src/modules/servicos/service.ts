import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { AtualizarTipoServicoInput, CriarTipoServicoInput } from "./schema";

const DIACRITICOS = new RegExp("[\\u0300-\\u036f]", "g");

function slugify(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(DIACRITICOS, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function listarServicosAtivos() {
  return prisma.tipoServico.findMany({ where: { ativo: true }, orderBy: { ordem: "asc" } });
}

export function listarTodosServicos() {
  return prisma.tipoServico.findMany({ orderBy: { ordem: "asc" } });
}

export async function criarTipoServico(input: CriarTipoServicoInput) {
  const slug = slugify(input.nome);
  const existente = await prisma.tipoServico.findUnique({ where: { slug } });
  if (existente) throw AppError.conflict("Já existe um serviço com esse nome.");

  return prisma.tipoServico.create({
    data: { nome: input.nome, slug, descricao: input.descricao, ordem: input.ordem ?? 0 },
  });
}

export async function atualizarTipoServico(id: string, input: AtualizarTipoServicoInput) {
  const servico = await prisma.tipoServico.findUnique({ where: { id } });
  if (!servico) throw AppError.notFound("Serviço");

  return prisma.tipoServico.update({
    where: { id },
    data: {
      ...(input.nome !== undefined && { nome: input.nome, slug: slugify(input.nome) }),
      ...(input.descricao !== undefined && { descricao: input.descricao }),
      ...(input.ordem !== undefined && { ordem: input.ordem }),
      ...(input.ativo !== undefined && { ativo: input.ativo }),
    },
  });
}

export async function removerTipoServico(id: string) {
  const servico = await prisma.tipoServico.findUnique({ where: { id } });
  if (!servico) throw AppError.notFound("Serviço");
  await prisma.tipoServico.delete({ where: { id } });
}
