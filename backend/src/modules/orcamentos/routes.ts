import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth, requireRole } from "../../middlewares/auth";
import { publicFormRateLimit } from "../../middlewares/rateLimit";
import { upload } from "../../middlewares/upload";
import * as orcamentoController from "./controller";

export const orcamentosPublicRouter = Router();

/**
 * @openapi
 * /api/orcamentos:
 *   post:
 *     summary: Solicita um orçamento (público, com até 5 fotos)
 *     tags: [Orçamentos]
 *     responses:
 *       201: { description: Protocolo gerado }
 */
orcamentosPublicRouter.post(
  "/",
  publicFormRateLimit,
  upload.array("fotos", 5),
  asyncHandler(orcamentoController.solicitar)
);

/**
 * @openapi
 * /api/orcamentos/acompanhar/{protocolo}:
 *   get:
 *     summary: Consulta o andamento de um orçamento pelo protocolo
 *     tags: [Orçamentos]
 *     parameters:
 *       - in: path
 *         name: protocolo
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Dados públicos do orçamento }
 *       404: { description: Protocolo não encontrado }
 */
orcamentosPublicRouter.get("/acompanhar/:protocolo", asyncHandler(orcamentoController.acompanhar));

export const orcamentosAdminRouter = Router();
orcamentosAdminRouter.use(requireAuth);

orcamentosAdminRouter.get("/", asyncHandler(orcamentoController.listar));
orcamentosAdminRouter.post("/", asyncHandler(orcamentoController.criarInterno));
orcamentosAdminRouter.get("/:id", asyncHandler(orcamentoController.obter));
orcamentosAdminRouter.get("/:id/pdf", asyncHandler(orcamentoController.baixarPdf));
orcamentosAdminRouter.post("/:id/enviar-email", asyncHandler(orcamentoController.enviarPorEmail));
orcamentosAdminRouter.patch("/:id/status", asyncHandler(orcamentoController.atualizarStatus));
orcamentosAdminRouter.patch("/:id/valores", asyncHandler(orcamentoController.atualizarValores));
orcamentosAdminRouter.post("/:id/itens", asyncHandler(orcamentoController.adicionarItem));
orcamentosAdminRouter.delete(
  "/:id/itens/:itemId",
  requireRole("ADMIN", "GERENTE"),
  asyncHandler(orcamentoController.removerItem)
);
