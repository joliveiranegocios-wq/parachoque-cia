import { z } from "zod";

export const criarVeiculoSchema = z.object({
  clienteId: z.string().min(1),
  marca: z.string().min(1, "Informe a marca."),
  modelo: z.string().min(1, "Informe o modelo."),
  ano: z.string().optional(),
  placa: z.string().min(4, "Informe a placa."),
});

export const atualizarVeiculoSchema = criarVeiculoSchema.omit({ clienteId: true }).partial();

export type CriarVeiculoInput = z.infer<typeof criarVeiculoSchema>;
export type AtualizarVeiculoInput = z.infer<typeof atualizarVeiculoSchema>;
