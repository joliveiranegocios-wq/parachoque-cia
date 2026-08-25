import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth, requireRole } from "../../middlewares/auth";
import { atualizarConfiguracaoSchema } from "./schema";
import * as configuracaoService from "./service";

export const configuracaoPublicRouter = Router();
configuracaoPublicRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(await configuracaoService.obterConfiguracao());
  })
);

export const configuracaoAdminRouter = Router();
configuracaoAdminRouter.use(requireAuth, requireRole("ADMIN", "GERENTE"));
configuracaoAdminRouter.put(
  "/",
  asyncHandler(async (req, res) => {
    const input = atualizarConfiguracaoSchema.parse(req.body);
    res.json(await configuracaoService.atualizarConfiguracao(input));
  })
);
