import { z } from "zod";

export const STATUS_ORCAMENTO = [
  "PENDENTE",
  "EM_ANALISE",
  "APROVADO",
  "RECUSADO",
  "EM_EXECUCAO",
  "FINALIZADO",
] as const;

export const solicitarOrcamentoSchema = z.object({
  cliente: z.object({
    nome: z.string().min(2, "Informe o nome completo."),
    email: z.string().email().optional().or(z.literal("")),
    telefone: z.string().min(8, "Informe um telefone válido."),
  }),
  veiculo: z.object({
    marca: z.string().min(1, "Informe a marca."),
    modelo: z.string().min(1, "Informe o modelo."),
    ano: z.string().optional(),
    placa: z.string().min(4, "Informe a placa."),
  }),
  descricaoDano: z.string().min(5, "Descreva o dano com mais detalhes."),
  tipoServicoIds: z.array(z.string()).optional().default([]),
});

// Usado pela equipe para cadastrar um orçamento diretamente pelo painel
// (ex: cliente que ligou ou apareceu na oficina), sem passar pelo formulário
// público. Aceita um cliente/veículo novo (mesma estrutura da solicitação
// pública) OU o id de um cliente/veículo já cadastrado.
export const criarOrcamentoInternoSchema = z
  .object({
    clienteId: z.string().optional(),
    cliente: solicitarOrcamentoSchema.shape.cliente.optional(),
    veiculoId: z.string().optional(),
    veiculo: solicitarOrcamentoSchema.shape.veiculo.optional(),
    descricaoDano: z.string().min(5, "Descreva o dano com mais detalhes."),
    tipoServicoIds: z.array(z.string()).optional().default([]),
    status: z.enum(STATUS_ORCAMENTO).optional(),
  })
  .refine((dados) => !!dados.clienteId || !!dados.cliente, {
    message: "Selecione um cliente cadastrado ou informe os dados de um novo cliente.",
    path: ["cliente"],
  })
  .refine((dados) => !!dados.veiculoId || !!dados.veiculo, {
    message: "Selecione um veículo cadastrado ou informe os dados de um novo veículo.",
    path: ["veiculo"],
  });

export const atualizarStatusSchema = z.object({
  status: z.enum(STATUS_ORCAMENTO),
  observacao: z.string().optional(),
});

export const atualizarValoresSchema = z.object({
  valorPecas: z.number().nonnegative().optional(),
  valorMaoDeObra: z.number().nonnegative().optional(),
  prazoEstimadoDias: z.number().int().positive().optional(),
  observacoesInternas: z.string().optional(),
});

export const criarItemSchema = z.object({
  descricao: z.string().min(1),
  valor: z.number().nonnegative(),
  tipo: z.enum(["PECA", "MAO_DE_OBRA"]).default("PECA"),
});

export type SolicitarOrcamentoInput = z.infer<typeof solicitarOrcamentoSchema>;
export type CriarOrcamentoInternoInput = z.infer<typeof criarOrcamentoInternoSchema>;
export type AtualizarStatusInput = z.infer<typeof atualizarStatusSchema>;
export type AtualizarValoresInput = z.infer<typeof atualizarValoresSchema>;
export type CriarItemInput = z.infer<typeof criarItemSchema>;
