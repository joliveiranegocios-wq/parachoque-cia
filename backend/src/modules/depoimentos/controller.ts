import { Request, Response } from "express";
import * as depoimentoService from "./service";
import { atualizarDepoimentoSchema, criarDepoimentoSchema } from "./schema";

export async function listarPublico(_req: Request, res: Response) {
  res.json(await depoimentoService.listarAprovados());
}

export async function listarAdmin(_req: Request, res: Response) {
  res.json(await depoimentoService.listarTodos());
}

export async function criar(req: Request, res: Response) {
  const input = criarDepoimentoSchema.parse(req.body);
  res.status(201).json(await depoimentoService.criarDepoimento(input));
}

export async function atualizar(req: Request, res: Response) {
  const input = atualizarDepoimentoSchema.parse(req.body);
  res.json(await depoimentoService.atualizarDepoimento(req.params.id, input));
}

export async function remover(req: Request, res: Response) {
  await depoimentoService.removerDepoimento(req.params.id);
  res.status(204).send();
}
