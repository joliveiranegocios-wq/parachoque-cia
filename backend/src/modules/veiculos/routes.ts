import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth } from "../../middlewares/auth";
import * as veiculoController from "./controller";

export const veiculosRouter = Router();
veiculosRouter.use(requireAuth);

veiculosRouter.get("/", asyncHandler(veiculoController.buscarPorPlaca));
veiculosRouter.post("/", asyncHandler(veiculoController.criar));
veiculosRouter.put("/:id", asyncHandler(veiculoController.atualizar));
veiculosRouter.delete("/:id", asyncHandler(veiculoController.remover));
