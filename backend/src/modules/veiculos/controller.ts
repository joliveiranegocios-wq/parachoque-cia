import { Request, Response } from "express";
import * as veiculoService from "./service";
import { atualizarVeiculoSchema, criarVeiculoSchema } from "./schema";

export async function buscarPorPlaca(req: Request, res: Response) {
  const veiculos = await veiculoService.buscarPorPlaca((req.query.placa as string) ?? "");
  res.json(veiculos);
}

export async function criar(req: Request, res: Response) {
  const input = criarVeiculoSchema.parse(req.body);
  const veiculo = await veiculoService.criarVeiculo(input);
  res.status(201).json(veiculo);
}

export async function atualizar(req: Request, res: Response) {
  const input = atualizarVeiculoSchema.parse(req.body);
  const veiculo = await veiculoService.atualizarVeiculo(req.params.id, input);
  res.json(veiculo);
}

export async function remover(req: Request, res: Response) {
  await veiculoService.removerVeiculo(req.params.id);
  res.status(204).send();
}
