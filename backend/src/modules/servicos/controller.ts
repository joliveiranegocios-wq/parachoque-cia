import { Request, Response } from "express";
import * as servicoService from "./service";
import { atualizarTipoServicoSchema, criarTipoServicoSchema } from "./schema";

export async function listarPublico(_req: Request, res: Response) {
  res.json(await servicoService.listarServicosAtivos());
}

export async function listarAdmin(_req: Request, res: Response) {
  res.json(await servicoService.listarTodosServicos());
}

export async function criar(req: Request, res: Response) {
  const input = criarTipoServicoSchema.parse(req.body);
  res.status(201).json(await servicoService.criarTipoServico(input));
}

export async function atualizar(req: Request, res: Response) {
  const input = atualizarTipoServicoSchema.parse(req.body);
  res.json(await servicoService.atualizarTipoServico(req.params.id, input));
}

export async function remover(req: Request, res: Response) {
  await servicoService.removerTipoServico(req.params.id);
  res.status(204).send();
}
