import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { gerarProtocolo } from "../../utils/protocolo";
import { processarEArmazenarImagem } from "../../lib/imageProcessor";
import { enviarEmail } from "../../lib/mailer";
import { gerarPdfOrcamento } from "../../lib/orcamentoPdf";
import { registrarAuditoria } from "../../lib/audit";
import { env } from "../../config/env";
import {
  AtualizarStatusInput,
  AtualizarValoresInput,
  CriarItemInput,
  CriarOrcamentoInternoInput,
  SolicitarOrcamentoInput,
} from "./schema";

const orcamentoComRelacoes = {
  cliente: true,
  veiculo: true,
  itens: true,
  anexos: true,
  fotos: true,
  servicos: { include: { tipoServico: true } },
  historico: { orderBy: { createdAt: "desc" as const } },
};

async function protocoloUnico(): Promise<string> {
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const protocolo = gerarProtocolo();
    const existe = await prisma.orcamento.findUnique({ where: { protocolo } });
    if (!existe) return protocolo;
  }
  throw new Error("Não foi possível gerar um protocolo único. Tente novamente.");
}

async function encontrarOuCriarCliente(dados: SolicitarOrcamentoInput["cliente"]) {
  const existente = await prisma.cliente.findFirst({ where: { telefone: dados.telefone } });
  if (existente) return existente;
  return prisma.cliente.create({
    data: { nome: dados.nome, telefone: dados.telefone, email: dados.email || null },
  });
}

async function encontrarOuCriarVeiculo(clienteId: string, dados: SolicitarOrcamentoInput["veiculo"]) {
  const placa = dados.placa.toUpperCase();
  const existente = await prisma.veiculo.findFirst({ where: { placa, clienteId } });
  if (existente) return existente;
  return prisma.veiculo.create({
    data: { clienteId, marca: dados.marca, modelo: dados.modelo, ano: dados.ano, placa },
  });
}

// Fluxo público: cliente solicita orçamento pelo site, com até 5 fotos anexadas.
export async function solicitarOrcamento(
  input: SolicitarOrcamentoInput,
  arquivos: Express.Multer.File[]
) {
  const cliente = await encontrarOuCriarCliente(input.cliente);
  const veiculo = await encontrarOuCriarVeiculo(cliente.id, input.veiculo);
  const protocolo = await protocoloUnico();

  const orcamento = await prisma.orcamento.create({
    data: {
      protocolo,
      clienteId: cliente.id,
      veiculoId: veiculo.id,
      descricaoDano: input.descricaoDano,
      status: "PENDENTE",
      servicos: {
        create: input.tipoServicoIds.map((tipoServicoId) => ({ tipoServicoId })),
      },
      historico: {
        create: { statusNovo: "PENDENTE", observacao: "Solicitação recebida pelo site." },
      },
    },
  });

  for (const [index, arquivo] of arquivos.slice(0, 5).entries()) {
    const { url } = await processarEArmazenarImagem(
      arquivo.buffer,
      `orcamentos/${orcamento.id}/anexos`,
      `anexo-${index + 1}-${Date.now()}`
    );
    await prisma.orcamentoAnexo.create({ data: { orcamentoId: orcamento.id, url } });
  }

  if (cliente.email) {
    await enviarEmail({
      to: cliente.email,
      subject: `${env.APP_NAME} — Orçamento recebido (protocolo ${protocolo})`,
      html: `<p>Olá, ${cliente.nome}!</p><p>Recebemos sua solicitação de orçamento. Use o protocolo <strong>${protocolo}</strong> para acompanhar o andamento em nosso site.</p>`,
    });
  }

  return { protocolo };
}

// Fluxo interno: um membro da equipe cadastra o orçamento diretamente pelo
// painel (ex: cliente que ligou ou apareceu na oficina), sem passar pelo
// formulário público.
export async function criarOrcamentoInterno(input: CriarOrcamentoInternoInput, userId: string) {
  const cliente = input.clienteId
    ? await prisma.cliente.findUnique({ where: { id: input.clienteId } })
    : await encontrarOuCriarCliente(input.cliente!);
  if (!cliente) throw AppError.notFound("Cliente");

  const veiculo = input.veiculoId
    ? await prisma.veiculo.findFirst({ where: { id: input.veiculoId, clienteId: cliente.id } })
    : await encontrarOuCriarVeiculo(cliente.id, input.veiculo!);
  if (!veiculo) throw AppError.notFound("Veículo");

  const protocolo = await protocoloUnico();
  const status = input.status ?? "PENDENTE";

  const orcamento = await prisma.orcamento.create({
    data: {
      protocolo,
      clienteId: cliente.id,
      veiculoId: veiculo.id,
      descricaoDano: input.descricaoDano,
      status,
      servicos: {
        create: input.tipoServicoIds.map((tipoServicoId) => ({ tipoServicoId })),
      },
      historico: {
        create: { statusNovo: status, observacao: "Orçamento cadastrado pela equipe.", userId },
      },
    },
  });

  await registrarAuditoria({
    userId,
    acao: "CRIAR_ORCAMENTO_INTERNO",
    entidade: "Orcamento",
    entidadeId: orcamento.id,
    detalhes: `Protocolo ${protocolo}`,
  });

  return obterOrcamento(orcamento.id);
}

export function buscarPorProtocolo(protocolo: string) {
  return prisma.orcamento.findUnique({
    where: { protocolo },
    include: {
      cliente: { select: { nome: true } },
      veiculo: true,
      servicos: { include: { tipoServico: true } },
      historico: { orderBy: { createdAt: "asc" } },
      fotos: true,
    },
  });
}

export function listarOrcamentos(status?: string) {
  return prisma.orcamento.findMany({
    where: status ? { status } : undefined,
    include: { cliente: true, veiculo: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function obterOrcamento(id: string) {
  const orcamento = await prisma.orcamento.findUnique({
    where: { id },
    include: orcamentoComRelacoes,
  });
  if (!orcamento) throw AppError.notFound("Orçamento");
  return orcamento;
}

export async function atualizarStatus(id: string, input: AtualizarStatusInput, userId: string) {
  const orcamento = await obterOrcamento(id);

  await prisma.$transaction([
    prisma.orcamento.update({ where: { id }, data: { status: input.status } }),
    prisma.orcamentoHistorico.create({
      data: {
        orcamentoId: id,
        statusAnterior: orcamento.status,
        statusNovo: input.status,
        observacao: input.observacao,
        userId,
      },
    }),
  ]);

  await registrarAuditoria({
    userId,
    acao: "ATUALIZAR_STATUS_ORCAMENTO",
    entidade: "Orcamento",
    entidadeId: id,
    detalhes: `${orcamento.status} -> ${input.status}`,
  });

  return obterOrcamento(id);
}

export async function atualizarValores(id: string, input: AtualizarValoresInput) {
  await obterOrcamento(id);
  return prisma.orcamento.update({
    where: { id },
    data: {
      ...(input.valorPecas !== undefined && { valorPecas: input.valorPecas }),
      ...(input.valorMaoDeObra !== undefined && { valorMaoDeObra: input.valorMaoDeObra }),
      ...(input.prazoEstimadoDias !== undefined && { prazoEstimadoDias: input.prazoEstimadoDias }),
      ...(input.observacoesInternas !== undefined && { observacoesInternas: input.observacoesInternas }),
    },
  });
}

export async function adicionarItem(id: string, input: CriarItemInput) {
  await obterOrcamento(id);
  return prisma.orcamentoItem.create({ data: { orcamentoId: id, ...input } });
}

export async function removerItem(orcamentoId: string, itemId: string) {
  const item = await prisma.orcamentoItem.findFirst({ where: { id: itemId, orcamentoId } });
  if (!item) throw AppError.notFound("Item do orçamento");
  await prisma.orcamentoItem.delete({ where: { id: itemId } });
}

export async function gerarPdf(id: string): Promise<Buffer> {
  const [orcamento, configuracao] = await Promise.all([
    obterOrcamento(id),
    prisma.configuracaoEmpresa.findUnique({ where: { id: "default" } }),
  ]);

  return gerarPdfOrcamento({
    protocolo: orcamento.protocolo,
    createdAt: orcamento.createdAt,
    descricaoDano: orcamento.descricaoDano,
    status: orcamento.status,
    prazoEstimadoDias: orcamento.prazoEstimadoDias,
    valorPecas: orcamento.valorPecas,
    valorMaoDeObra: orcamento.valorMaoDeObra,
    cliente: orcamento.cliente,
    veiculo: orcamento.veiculo,
    itens: orcamento.itens,
    empresa: configuracao
      ? { telefone: configuracao.telefone, whatsapp: configuracao.whatsapp, endereco: configuracao.endereco }
      : undefined,
  });
}

export async function enviarPdfPorEmail(id: string): Promise<void> {
  const orcamento = await obterOrcamento(id);
  if (!orcamento.cliente.email) {
    throw AppError.badRequest("Este cliente não possui e-mail cadastrado.");
  }

  const pdf = await gerarPdf(id);
  await enviarEmail({
    to: orcamento.cliente.email,
    subject: `${env.APP_NAME} — Orçamento ${orcamento.protocolo}`,
    html: `<p>Olá, ${orcamento.cliente.nome}!</p><p>Segue em anexo o orçamento referente ao protocolo <strong>${orcamento.protocolo}</strong>.</p>`,
    attachments: [{ filename: `orcamento-${orcamento.protocolo}.pdf`, content: pdf }],
  });
}
