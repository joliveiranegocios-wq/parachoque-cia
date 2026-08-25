import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as servicoController from "./controller";

export const servicosPublicRouter = Router();
/**
 * @openapi
 * /api/servicos:
 *   get:
 *     summary: Lista os serviços ativos oferecidos pela oficina
 *     tags: [Serviços]
 *     responses:
 *       200: { description: Lista de serviços }
 */
servicosPublicRouter.get("/", asyncHandler(servicoController.listarPublico));

export const servicosAdminRouter = Router();
servicosAdminRouter.use(requireAuth);
servicosAdminRouter.get("/", asyncHandler(servicoController.listarAdmin));
servicosAdminRouter.post("/", requireRole("ADMIN", "GERENTE"), asyncHandler(servicoController.criar));
servicosAdminRouter.put("/:id", requireRole("ADMIN", "GERENTE"), asyncHandler(servicoController.atualizar));
servicosAdminRouter.delete("/:id", requireRole("ADMIN", "GERENTE"), asyncHandler(servicoController.remover));
