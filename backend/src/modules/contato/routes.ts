import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth } from "../../middlewares/auth";
import { publicFormRateLimit } from "../../middlewares/rateLimit";
import * as contatoController from "./controller";

export const contatoPublicRouter = Router();

/**
 * @openapi
 * /api/contato:
 *   post:
 *     summary: Envia uma mensagem de contato pelo site
 *     tags: [Contato]
 *     responses:
 *       201: { description: Mensagem enviada }
 */
contatoPublicRouter.post("/", publicFormRateLimit, asyncHandler(contatoController.criar));

export const contatoAdminRouter = Router();
contatoAdminRouter.use(requireAuth);
contatoAdminRouter.get("/", asyncHandler(contatoController.listar));
contatoAdminRouter.patch("/:id/lida", asyncHandler(contatoController.marcarComoLida));
