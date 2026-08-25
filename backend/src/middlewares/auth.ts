import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { verifyAccessToken } from "../lib/jwt";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
    nome: string;
  };
}

// Exige um access token JWT válido no header Authorization: Bearer <token>.
export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(AppError.unauthorized("Token de acesso ausente."));
  }

  const token = header.slice("Bearer ".length);
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role, nome: payload.nome };
    return next();
  } catch {
    return next(AppError.unauthorized("Token de acesso inválido ou expirado."));
  }
}

// Restringe a rota a usuários com um dos papéis informados. Usar depois de requireAuth.
export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized());
    }
    if (!roles.includes(req.user.role)) {
      return next(AppError.forbidden("Você não tem permissão para executar esta ação."));
    }
    return next();
  };
}
