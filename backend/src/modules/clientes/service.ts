import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { AtualizarClienteInput, CriarClienteInput } from "./schema";

export function listarClientes(busca?: string) {
  return prisma.cliente.findMany({
    where: busca
      ? {
          OR: [
            { nome: { contains: busca } },
            { telefone: { contains: busca } },
            { email: { contains: busca } },
          ],
        }
      : undefined,
    include: { veiculos: true },
    orderBy: { nome: "asc" },
  });
}

export async function obterCliente(id: string) {
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: { veiculos: true, orcamentos: { orderBy: { createdAt: "desc" } } },
  });
  if (!cliente) throw AppError.notFound("Cliente");
  return cliente;
}

export function criarCliente(input: CriarClienteInput) {
  return prisma.cliente.create({
    data: { nome: input.nome, telefone: input.telefone, email: input.email || null },
  });
}

export async function atualizarCliente(id: string, input: AtualizarClienteInput) {
  await obterCliente(id);
  return prisma.cliente.update({
    where: { id },
    data: {
      ...(input.nome !== undefined && { nome: input.nome }),
      ...(input.telefone !== undefined && { telefone: input.telefone }),
      ...(input.email !== undefined && { email: input.email || null }),
    },
  });
}

export async function removerCliente(id: string) {
  await obterCliente(id);
  await prisma.cliente.delete({ where: { id } });
}
