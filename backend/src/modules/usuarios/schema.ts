import { z } from "zod";

export const ROLES = ["ADMIN", "GERENTE", "FUNCIONARIO"] as const;

export const criarUsuarioSchema = z.object({
  nome: z.string().min(2),
  email: z.string().email(),
  senha: z.string().min(6, "A senha deve ter ao menos 6 caracteres."),
  role: z.enum(ROLES).default("FUNCIONARIO"),
});

export const atualizarUsuarioSchema = z.object({
  nome: z.string().min(2).optional(),
  role: z.enum(ROLES).optional(),
  ativo: z.boolean().optional(),
  senha: z.string().min(6).optional(),
});

export type CriarUsuarioInput = z.infer<typeof criarUsuarioSchema>;
export type AtualizarUsuarioInput = z.infer<typeof atualizarUsuarioSchema>;
