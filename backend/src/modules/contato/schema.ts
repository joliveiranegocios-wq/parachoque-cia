import { z } from "zod";

export const criarContatoSchema = z.object({
  nome: z.string().min(2, "Informe o nome."),
  email: z.string().email("E-mail inválido."),
  telefone: z.string().optional(),
  mensagem: z.string().min(5, "Escreva sua mensagem."),
});

export type CriarContatoInput = z.infer<typeof criarContatoSchema>;
