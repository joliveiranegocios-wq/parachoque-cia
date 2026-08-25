import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as depoimentoController from "./controller";

export const depoimentosPublicRouter = Router();
depoimentosPublicRouter.get("/", asyncHandler(depoimentoController.listarPublico));

export const depoimentosAdminRouter = Router();
depoimentosAdminRouter.use(requireAuth);
depoimentosAdminRouter.get("/", asyncHandler(depoimentoController.listarAdmin));
depoimentosAdminRouter.post("/", asyncHandler(depoimentoController.criar));
depoimentosAdminRouter.put("/:id", asyncHandler(depoimentoController.atualizar));
depoimentosAdminRouter.delete("/:id", requireRole("ADMIN", "GERENTE"), asyncHandler(depoimentoController.remover));
