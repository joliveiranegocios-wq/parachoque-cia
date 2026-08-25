import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { AtualizarVeiculoInput, CriarVeiculoInput } from "./schema";

export function buscarPorPlaca(placa: string) {
  return prisma.veiculo.findMany({
    where: { placa: { contains: placa.toUpperCase() } },
    include: { cliente: true },
  });
}

export async function criarVeiculo(input: CriarVeiculoInput) {
  const cliente = await prisma.cliente.findUnique({ where: { id: input.clienteId } });
  if (!cliente) throw AppError.notFound("Cliente");

  return prisma.veiculo.create({
    data: {
      clienteId: input.clienteId,
      marca: input.marca,
      modelo: input.modelo,
      ano: input.ano,
      placa: input.placa.toUpperCase(),
    },
  });
}

export async function atualizarVeiculo(id: string, input: AtualizarVeiculoInput) {
  const veiculo = await prisma.veiculo.findUnique({ where: { id } });
  if (!veiculo) throw AppError.notFound("Veículo");

  return prisma.veiculo.update({
    where: { id },
    data: {
      ...(input.marca !== undefined && { marca: input.marca }),
      ...(input.modelo !== undefined && { modelo: input.modelo }),
      ...(input.ano !== undefined && { ano: input.ano }),
      ...(input.placa !== undefined && { placa: input.placa.toUpperCase() }),
    },
  });
}

export async function removerVeiculo(id: string) {
  const veiculo = await prisma.veiculo.findUnique({ where: { id } });
  if (!veiculo) throw AppError.notFound("Veículo");
  await prisma.veiculo.delete({ where: { id } });
}
