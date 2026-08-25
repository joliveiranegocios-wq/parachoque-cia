import { Request, Response } from "express";
import { env } from "../../config/env";
import { loginSchema } from "./schema";
import * as authService from "./service";
import { AppError } from "../../utils/AppError";
import { AuthenticatedRequest } from "../../middlewares/auth";
import { prisma } from "../../lib/prisma";

const REFRESH_COOKIE = "refreshToken";

// Em dev, frontend e backend são o mesmo "site" (localhost em portas
// diferentes), então SameSite=Strict funciona e é mais seguro. Em produção,
// se o frontend (ex: Netlify) e o backend (ex: Render) ficarem em domínios
// diferentes, o pedido de /auth/refresh feito pelo navegador é
// cross-site — só funciona com SameSite=None, que por sua vez exige
// Secure (HTTPS), sempre verdadeiro em produção.
function setRefreshCookie(res: Response, token: string) {
  const producao = env.NODE_ENV === "production";
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: producao,
    sameSite: producao ? "none" : "strict",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const { accessToken, refreshToken, usuario } = await authService.login(input);
  setRefreshCookie(res, refreshToken);
  res.json({
    accessToken,
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role },
  });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw AppError.unauthorized("Sessão não encontrada.");

  const { accessToken, refreshToken, usuario } = await authService.refresh(token);
  setRefreshCookie(res, refreshToken);
  res.json({
    accessToken,
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, role: usuario.role },
  });
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) await authService.logout(token);
  const producao = env.NODE_ENV === "production";
  res.clearCookie(REFRESH_COOKIE, { path: "/api/auth", secure: producao, sameSite: producao ? "none" : "strict" });
  res.status(204).send();
}

export async function me(req: AuthenticatedRequest, res: Response) {
  const usuario = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, nome: true, email: true, role: true },
  });
  if (!usuario) throw AppError.notFound("Usuário");
  res.json(usuario);
}
