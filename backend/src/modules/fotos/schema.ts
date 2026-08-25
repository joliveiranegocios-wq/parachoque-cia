import { z } from "zod";

export const uploadFotoSchema = z.object({
  orcamentoId: z.string().min(1),
  tipo: z.enum(["ANTES", "DEPOIS"]),
});

export const gerarComparativoSchema = z.object({
  orcamentoId: z.string().min(1),
  fotoAntesId: z.string().min(1),
  fotoDepoisId: z.string().min(1),
});

export type UploadFotoInput = z.infer<typeof uploadFotoSchema>;
export type GerarComparativoInput = z.infer<typeof gerarComparativoSchema>;
