import { Request, Response } from "express";
import * as usuarioService from "./service";
import { atualizarUsuarioSchema, criarUsuarioSchema } from "./schema";

export async function listar(_req: Request, res: Response) {
  res.json(await usuarioService.listarUsuarios());
}

export async function criar(req: Request, res: Response) {
  const input = criarUsuarioSchema.parse(req.body);
  res.status(201).json(await usuarioService.criarUsuario(input));
}

export async function atualizar(req: Request, res: Response) {
  const input = atualizarUsuarioSchema.parse(req.body);
  res.json(await usuarioService.atualizarUsuario(req.params.id, input));
}
