import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as clienteController from "./controller";

export const clientesRouter = Router();
clientesRouter.use(requireAuth);

/**
 * @openapi
 * /api/admin/clientes:
 *   get:
 *     summary: Lista clientes (com filtro por nome/telefone/e-mail)
 *     tags: [Clientes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de clientes }
 */
clientesRouter.get("/", asyncHandler(clienteController.listar));
clientesRouter.get("/:id", asyncHandler(clienteController.obter));
clientesRouter.post("/", asyncHandler(clienteController.criar));
clientesRouter.put("/:id", asyncHandler(clienteController.atualizar));
clientesRouter.delete("/:id", requireRole("ADMIN", "GERENTE"), asyncHandler(clienteController.remover));
