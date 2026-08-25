import { prisma } from "../../lib/prisma";
import { hashPassword } from "../../lib/password";
import { AppError } from "../../utils/AppError";
import { AtualizarUsuarioInput, CriarUsuarioInput } from "./schema";

const SELECAO_PUBLICA = { id: true, nome: true, email: true, role: true, ativo: true, createdAt: true } as const;

export function listarUsuarios() {
  return prisma.user.findMany({ select: SELECAO_PUBLICA, orderBy: { nome: "asc" } });
}

export async function criarUsuario(input: CriarUsuarioInput) {
  const existente = await prisma.user.findUnique({ where: { email: input.email } });
  if (existente) throw AppError.conflict("Já existe um usuário com este e-mail.");

  const senhaHash = await hashPassword(input.senha);
  return prisma.user.create({
    data: { nome: input.nome, email: input.email, senhaHash, role: input.role },
    select: SELECAO_PUBLICA,
  });
}

export async function atualizarUsuario(id: string, input: AtualizarUsuarioInput) {
  const usuario = await prisma.user.findUnique({ where: { id } });
  if (!usuario) throw AppError.notFound("Usuário");

  return prisma.user.update({
    where: { id },
    data: {
      ...(input.nome !== undefined && { nome: input.nome }),
      ...(input.role !== undefined && { role: input.role }),
      ...(input.ativo !== undefined && { ativo: input.ativo }),
      ...(input.senha !== undefined && { senhaHash: await hashPassword(input.senha) }),
    },
    select: SELECAO_PUBLICA,
  });
}
