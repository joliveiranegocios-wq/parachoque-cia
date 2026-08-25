import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { requireAuth, requireRole } from "../../middlewares/auth";
import * as socialController from "./controller";

export const socialRouter = Router();

// Callback do OAuth do Facebook: é o navegador do admin sendo redirecionado
// pelo próprio Facebook, então não chega com nosso Bearer token — a
// identidade de quem iniciou a conexão vem do "state" (ver oauthService).
socialRouter.get("/facebook/callback", asyncHandler(socialController.callbackFacebook));

socialRouter.use(requireAuth);

socialRouter.get("/facebook/connect", asyncHandler(socialController.conectarFacebook));
socialRouter.get("/contas", asyncHandler(socialController.listarContas));
socialRouter.delete("/contas/:id", requireRole("ADMIN", "GERENTE"), asyncHandler(socialController.desconectarConta));

socialRouter.get("/publicacoes", asyncHandler(socialController.listarPublicacoes));
socialRouter.get("/publicacoes/:id", asyncHandler(socialController.obterPublicacao));
socialRouter.post("/publicacoes", asyncHandler(socialController.criarPublicacao));
socialRouter.put("/publicacoes/:id", asyncHandler(socialController.atualizarPublicacao));
socialRouter.delete("/publicacoes/:id", asyncHandler(socialController.removerPublicacao));
socialRouter.post("/publicacoes/:id/publicar", asyncHandler(socialController.publicarAgora));
