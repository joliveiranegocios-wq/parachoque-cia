import { z } from "zod";

export const criarDepoimentoSchema = z.object({
  nomeCliente: z.string().min(2),
  fotoUrl: z.string().optional(),
  texto: z.string().min(5),
  nota: z.number().int().min(1).max(5).default(5),
});

export const atualizarDepoimentoSchema = criarDepoimentoSchema.partial().extend({
  aprovado: z.boolean().optional(),
});

export type CriarDepoimentoInput = z.infer<typeof criarDepoimentoSchema>;
export type AtualizarDepoimentoInput = z.infer<typeof atualizarDepoimentoSchema>;
