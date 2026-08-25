import { Response } from "express";
import { env } from "../../config/env";
import { AuthenticatedRequest } from "../../middlewares/auth";
import * as oauthService from "./oauthService";
import * as publicacaoService from "./publicacaoService";
import { atualizarPublicacaoSchema, criarPublicacaoSchema } from "./schema";

export async function conectarFacebook(req: AuthenticatedRequest, res: Response) {
  const url = oauthService.gerarUrlConexaoFacebook(req.user!.id);
  res.json({ url });
}

export async function callbackFacebook(req: AuthenticatedRequest, res: Response) {
  const { code, state } = req.query as { code: string; state: string };
  await oauthService.processarCallbackFacebook(code, state);
  res.redirect(`${env.FRONTEND_URL}/admin/redes-sociais?conectado=1`);
}

export async function listarContas(_req: AuthenticatedRequest, res: Response) {
  res.json(await oauthService.listarContas());
}

export async function desconectarConta(req: AuthenticatedRequest, res: Response) {
  await oauthService.desconectarConta(req.params.id);
  res.status(204).send();
}

export async function listarPublicacoes(_req: AuthenticatedRequest, res: Response) {
  res.json(await publicacaoService.listarPublicacoes());
}

export async function obterPublicacao(req: AuthenticatedRequest, res: Response) {
  res.json(await publicacaoService.obterPublicacao(req.params.id));
}

export async function criarPublicacao(req: AuthenticatedRequest, res: Response) {
  const input = criarPublicacaoSchema.parse(req.body);
  res.status(201).json(await publicacaoService.criarPublicacao(input, req.user!.id));
}

export async function atualizarPublicacao(req: AuthenticatedRequest, res: Response) {
  const input = atualizarPublicacaoSchema.parse(req.body);
  res.json(await publicacaoService.atualizarPublicacao(req.params.id, input));
}

export async function removerPublicacao(req: AuthenticatedRequest, res: Response) {
  await publicacaoService.removerPublicacao(req.params.id);
  res.status(204).send();
}

export async function publicarAgora(req: AuthenticatedRequest, res: Response) {
  await publicacaoService.executarPublicacao(req.params.id);
  res.json(await publicacaoService.obterPublicacao(req.params.id));
}
