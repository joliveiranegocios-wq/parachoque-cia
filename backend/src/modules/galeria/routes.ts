import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { listarGaleria } from "./service";

export const galeriaRouter = Router();

/**
 * @openapi
 * /api/galeria:
 *   get:
 *     summary: Lista trabalhos antes/depois para a galeria pública
 *     tags: [Galeria]
 *     parameters:
 *       - in: query
 *         name: servico
 *         schema: { type: string }
 *         description: Slug do tipo de serviço para filtrar
 *     responses:
 *       200: { description: Lista de trabalhos }
 */
galeriaRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await listarGaleria(req.query.servico as string | undefined));
  })
);
