import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import path from "path";
import { env } from "./config/env";
import { swaggerSpec } from "./config/swagger";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";

import { authRouter } from "./modules/auth/routes";
import { clientesRouter } from "./modules/clientes/routes";
import { veiculosRouter } from "./modules/veiculos/routes";
import { servicosPublicRouter, servicosAdminRouter } from "./modules/servicos/routes";
import { orcamentosPublicRouter, orcamentosAdminRouter } from "./modules/orcamentos/routes";
import { fotosRouter } from "./modules/fotos/routes";
import { galeriaRouter } from "./modules/galeria/routes";
import { contatoPublicRouter, contatoAdminRouter } from "./modules/contato/routes";
import { depoimentosPublicRouter, depoimentosAdminRouter } from "./modules/depoimentos/routes";
import { configuracaoPublicRouter, configuracaoAdminRouter } from "./modules/configuracao/routes";
import { dashboardRouter } from "./modules/dashboard/routes";
import { usuariosRouter } from "./modules/usuarios/routes";
import { socialRouter } from "./modules/social/routes";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(path.resolve(process.cwd(), env.UPLOAD_DIR)));

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: env.APP_NAME }));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas públicas (site institucional)
app.use("/api/auth", authRouter);
app.use("/api/servicos", servicosPublicRouter);
app.use("/api/orcamentos", orcamentosPublicRouter);
app.use("/api/galeria", galeriaRouter);
app.use("/api/contato", contatoPublicRouter);
app.use("/api/depoimentos", depoimentosPublicRouter);
app.use("/api/configuracao", configuracaoPublicRouter);

// Rotas administrativas (backoffice, exigem login)
app.use("/api/admin/clientes", clientesRouter);
app.use("/api/admin/veiculos", veiculosRouter);
app.use("/api/admin/servicos", servicosAdminRouter);
app.use("/api/admin/orcamentos", orcamentosAdminRouter);
app.use("/api/admin/fotos", fotosRouter);
app.use("/api/admin/contato", contatoAdminRouter);
app.use("/api/admin/depoimentos", depoimentosAdminRouter);
app.use("/api/admin/configuracao", configuracaoAdminRouter);
app.use("/api/admin/dashboard", dashboardRouter);
app.use("/api/admin/usuarios", usuariosRouter);
app.use("/api/admin/social", socialRouter);

app.use(notFoundHandler);
app.use(errorHandler);
