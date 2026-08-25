import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth } from "../../middlewares/auth";
import { upload as uploadMiddleware } from "../../middlewares/upload";
import * as fotoController from "./controller";

export const fotosRouter = Router();
fotosRouter.use(requireAuth);

fotosRouter.get("/", asyncHandler(fotoController.listar));
fotosRouter.post("/", uploadMiddleware.single("foto"), asyncHandler(fotoController.upload));
fotosRouter.post("/comparativo", asyncHandler(fotoController.comparativo));
fotosRouter.delete("/:id", asyncHandler(fotoController.remover));
