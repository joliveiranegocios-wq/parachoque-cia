import { Request, Response } from "express";
import * as clienteService from "./service";
import { atualizarClienteSchema, criarClienteSchema } from "./schema";

export async function listar(req: Request, res: Response) {
  const clientes = await clienteService.listarClientes(req.query.busca as string | undefined);
  res.json(clientes);
}

export async function obter(req: Request, res: Response) {
  const cliente = await clienteService.obterCliente(req.params.id);
  res.json(cliente);
}

export async function criar(req: Request, res: Response) {
  const input = criarClienteSchema.parse(req.body);
  const cliente = await clienteService.criarCliente(input);
  res.status(201).json(cliente);
}

export async function atualizar(req: Request, res: Response) {
  const input = atualizarClienteSchema.parse(req.body);
  const cliente = await clienteService.atualizarCliente(req.params.id, input);
  res.json(cliente);
}

export async function remover(req: Request, res: Response) {
  await clienteService.removerCliente(req.params.id);
  res.status(204).send();
}
