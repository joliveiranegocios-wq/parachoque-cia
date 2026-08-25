import jwt from "jsonwebtoken";
import { prisma } from "../../lib/prisma";
import { comparePassword } from "../../lib/password";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../lib/jwt";
import { sha256 } from "../../lib/hash";
import { AppError } from "../../utils/AppError";
import { registrarAuditoria } from "../../lib/audit";
import { LoginInput } from "./schema";

interface TokensGerados {
  accessToken: string;
  refreshToken: string;
  usuario: { id: string; nome: string; email: string; role: string };
}

async function emitirTokens(usuario: { id: string; nome: string; email: string; role: string }): Promise<TokensGerados> {
  const accessToken = signAccessToken({ sub: usuario.id, role: usuario.role, nome: usuario.nome });
  const refreshToken = signRefreshToken(usuario.id);

  const decoded = jwt.decode(refreshToken) as { exp: number };
  await prisma.refreshToken.create({
    data: {
      tokenHash: sha256(refreshToken),
      userId: usuario.id,
      expiresAt: new Date(decoded.exp * 1000),
    },
  });

  return { accessToken, refreshToken, usuario };
}

export async function login(input: LoginInput): Promise<TokensGerados> {
  const usuario = await prisma.user.findUnique({ where: { email: input.email } });
  if (!usuario || !usuario.ativo) {
    throw AppError.unauthorized("E-mail ou senha inválidos.");
  }

  const senhaValida = await comparePassword(input.senha, usuario.senhaHash);
  if (!senhaValida) {
    throw AppError.unauthorized("E-mail ou senha inválidos.");
  }

  const tokens = await emitirTokens(usuario);
  await registrarAuditoria({ userId: usuario.id, acao: "LOGIN", entidade: "User", entidadeId: usuario.id });
  return tokens;
}

export async function refresh(refreshToken: string): Promise<TokensGerados> {
  let payload: { sub: string };
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw AppError.unauthorized("Sessão expirada. Faça login novamente.");
  }

  const tokenHash = sha256(refreshToken);
  const registro = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!registro || registro.revokedAt || registro.expiresAt < new Date()) {
    throw AppError.unauthorized("Sessão expirada. Faça login novamente.");
  }

  const usuario = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!usuario || !usuario.ativo) {
    throw AppError.unauthorized("Usuário inválido.");
  }

  // Rotação: revoga o token usado e emite um novo par.
  await prisma.refreshToken.update({ where: { id: registro.id }, data: { revokedAt: new Date() } });
  return emitirTokens(usuario);
}

export async function logout(refreshToken: string): Promise<void> {
  const tokenHash = sha256(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
