import { z } from "zod";

export const criarPublicacaoSchema = z.object({
  legenda: z.string().min(1, "Escreva uma legenda."),
  hashtags: z.string().optional().default(""),
  localizacao: z.string().optional().default(""),
  agendadoPara: z.string().datetime().optional(),
  fotoIds: z.array(z.string()).min(1, "Selecione ao menos uma foto."),
  socialAccountIds: z.array(z.string()).min(1, "Selecione ao menos uma conta."),
  salvarComoRascunho: z.boolean().optional().default(false),
});

export const atualizarPublicacaoSchema = criarPublicacaoSchema.partial();

export type CriarPublicacaoInput = z.infer<typeof criarPublicacaoSchema>;
export type AtualizarPublicacaoInput = z.infer<typeof atualizarPublicacaoSchema>;
