import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as usuarioController from "./controller";

export const usuariosRouter = Router();
usuariosRouter.use(requireAuth, requireRole("ADMIN"));

usuariosRouter.get("/", asyncHandler(usuarioController.listar));
usuariosRouter.post("/", asyncHandler(usuarioController.criar));
usuariosRouter.put("/:id", asyncHandler(usuarioController.atualizar));
