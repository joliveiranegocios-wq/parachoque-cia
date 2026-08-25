import { Response } from "express";
import { AppError } from "../../utils/AppError";
import { AuthenticatedRequest } from "../../middlewares/auth";
import * as fotoService from "./service";
import { gerarComparativoSchema, uploadFotoSchema } from "./schema";

export async function listar(req: AuthenticatedRequest, res: Response) {
  const orcamentoId = req.query.orcamentoId as string;
  if (!orcamentoId) throw AppError.badRequest("Informe orcamentoId.");
  res.json(await fotoService.listarPorOrcamento(orcamentoId));
}

export async function upload(req: AuthenticatedRequest, res: Response) {
  const input = uploadFotoSchema.parse(req.body);
  const arquivo = req.file;
  if (!arquivo) throw AppError.badRequest("Envie uma foto.");
  res.status(201).json(await fotoService.uploadFoto(input, arquivo, req.user!.id));
}

export async function remover(req: AuthenticatedRequest, res: Response) {
  await fotoService.removerFoto(req.params.id);
  res.status(204).send();
}

export async function comparativo(req: AuthenticatedRequest, res: Response) {
  const input = gerarComparativoSchema.parse(req.body);
  const imagem = await fotoService.gerarComparativo(input);
  res.setHeader("Content-Type", "image/jpeg");
  res.send(imagem);
}
