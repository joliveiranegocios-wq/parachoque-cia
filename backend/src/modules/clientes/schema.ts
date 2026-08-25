import { z } from "zod";

export const criarClienteSchema = z.object({
  nome: z.string().min(2, "Informe o nome completo."),
  email: z.string().email().optional().or(z.literal("")),
  telefone: z.string().min(8, "Informe um telefone válido."),
});

export const atualizarClienteSchema = criarClienteSchema.partial();

export type CriarClienteInput = z.infer<typeof criarClienteSchema>;
export type AtualizarClienteInput = z.infer<typeof atualizarClienteSchema>;
