import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { iniciarAgendadorDePublicacoes } from "./modules/social/scheduler";

app.listen(env.PORT, () => {
  logger.info(`${env.APP_NAME} API rodando em ${env.BASE_URL} (porta ${env.PORT})`);
  logger.info(`Documentação da API disponível em ${env.BASE_URL}/api/docs`);
  iniciarAgendadorDePublicacoes();
});
