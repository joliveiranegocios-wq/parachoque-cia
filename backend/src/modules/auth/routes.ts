import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth } from "../../middlewares/auth";
import { loginRateLimit } from "../../middlewares/rateLimit";
import * as authController from "./controller";

export const authRouter = Router();

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Autentica um usuário do backoffice
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               senha: { type: string }
 *     responses:
 *       200: { description: Login realizado com sucesso }
 *       401: { description: Credenciais inválidas }
 */
authRouter.post("/login", loginRateLimit, asyncHandler(authController.login));

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Renova o access token usando o refresh token (cookie httpOnly)
 *     tags: [Auth]
 *     responses:
 *       200: { description: Novo access token emitido }
 */
authRouter.post("/refresh", asyncHandler(authController.refresh));

authRouter.post("/logout", asyncHandler(authController.logout));
authRouter.get("/me", requireAuth, asyncHandler(authController.me));
