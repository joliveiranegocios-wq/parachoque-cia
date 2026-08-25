import { z } from "zod";

export const criarTipoServicoSchema = z.object({
  nome: z.string().min(2),
  descricao: z.string().optional(),
  ordem: z.number().int().optional(),
});

export const atualizarTipoServicoSchema = criarTipoServicoSchema.partial().extend({
  ativo: z.boolean().optional(),
});

export type CriarTipoServicoInput = z.infer<typeof criarTipoServicoSchema>;
export type AtualizarTipoServicoInput = z.infer<typeof atualizarTipoServicoSchema>;
