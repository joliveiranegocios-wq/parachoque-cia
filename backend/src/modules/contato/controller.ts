import { Request, Response } from "express";
import * as contatoService from "./service";
import { criarContatoSchema } from "./schema";

export async function criar(req: Request, res: Response) {
  const input = criarContatoSchema.parse(req.body);
  res.status(201).json(await contatoService.criarContato(input));
}

export async function listar(req: Request, res: Response) {
  res.json(await contatoService.listarContatos(req.query.naoLidas === "true"));
}

export async function marcarComoLida(req: Request, res: Response) {
  res.json(await contatoService.marcarComoLida(req.params.id));
}
