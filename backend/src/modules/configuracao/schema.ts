import { z } from "zod";

export const atualizarConfiguracaoSchema = z.object({
  nome: z.string().min(1).optional(),
  telefone: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().optional(),
  endereco: z.string().optional(),
  horarioFuncionamento: z.string().optional(),
  facebookUrl: z.string().optional(),
  instagramUrl: z.string().optional(),
});

export type AtualizarConfiguracaoInput = z.infer<typeof atualizarConfiguracaoSchema>;
