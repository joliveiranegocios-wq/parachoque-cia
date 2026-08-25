import { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { AuthenticatedRequest } from "../../middlewares/auth";
import * as orcamentoService from "./service";
import {
  atualizarStatusSchema,
  atualizarValoresSchema,
  criarItemSchema,
  criarOrcamentoInternoSchema,
  solicitarOrcamentoSchema,
} from "./schema";

export async function solicitar(req: Request, res: Response) {
  const input = solicitarOrcamentoSchema.parse(JSON.parse(req.body.dados ?? "{}"));
  const arquivos = (req.files as Express.Multer.File[]) ?? [];
  const resultado = await orcamentoService.solicitarOrcamento(input, arquivos);
  res.status(201).json(resultado);
}

export async function criarInterno(req: AuthenticatedRequest, res: Response) {
  const input = criarOrcamentoInternoSchema.parse(req.body);
  const orcamento = await orcamentoService.criarOrcamentoInterno(input, req.user!.id);
  res.status(201).json(orcamento);
}

export async function acompanhar(req: Request, res: Response) {
  const orcamento = await orcamentoService.buscarPorProtocolo(req.params.protocolo);
  if (!orcamento) throw AppError.notFound("Orçamento");
  res.json(orcamento);
}

export async function listar(req: Request, res: Response) {
  res.json(await orcamentoService.listarOrcamentos(req.query.status as string | undefined));
}

export async function obter(req: Request, res: Response) {
  res.json(await orcamentoService.obterOrcamento(req.params.id));
}

export async function atualizarStatus(req: AuthenticatedRequest, res: Response) {
  const input = atualizarStatusSchema.parse(req.body);
  res.json(await orcamentoService.atualizarStatus(req.params.id, input, req.user!.id));
}

export async function atualizarValores(req: Request, res: Response) {
  const input = atualizarValoresSchema.parse(req.body);
  res.json(await orcamentoService.atualizarValores(req.params.id, input));
}

export async function adicionarItem(req: Request, res: Response) {
  const input = criarItemSchema.parse(req.body);
  res.status(201).json(await orcamentoService.adicionarItem(req.params.id, input));
}

export async function removerItem(req: Request, res: Response) {
  await orcamentoService.removerItem(req.params.id, req.params.itemId);
  res.status(204).send();
}

export async function baixarPdf(req: Request, res: Response) {
  const pdf = await orcamentoService.gerarPdf(req.params.id);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="orcamento-${req.params.id}.pdf"`);
  res.send(pdf);
}

export async function enviarPorEmail(req: Request, res: Response) {
  await orcamentoService.enviarPdfPorEmail(req.params.id);
  res.status(204).send();
}
