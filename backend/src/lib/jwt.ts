import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AccessTokenPayload {
  sub: string;
  role: string;
  nome: string;
}

// As durações vêm do .env como string livre (ex: "15m", "7d"); o tipo
// SignOptions["expiresIn"] do jsonwebtoken exige um literal específico, então
// fazemos o cast aqui, no único lugar onde isso é assinado.
const accessExpiresIn = env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"];
const refreshExpiresIn = env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"];

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: accessExpiresIn });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
}

export function signRefreshToken(userId: string): string {
  // O "jti" aleatório garante que dois refresh tokens emitidos no mesmo
  // segundo (ex: chamadas concorrentes de /auth/refresh) nunca colidam —
  // sem ele, o payload seria idêntico e geraria o mesmo JWT assinado,
  // quebrando a constraint de unicidade do hash salvo no banco.
  return jwt.sign({ sub: userId, jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
    expiresIn: refreshExpiresIn,
  });
}

export function verifyRefreshToken(token: string): { sub: string } {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as { sub: string };
}
