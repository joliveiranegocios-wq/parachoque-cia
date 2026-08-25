import "dotenv/config";
import { z } from "zod";

// Valida e centraliza todas as variáveis de ambiente. Se algo obrigatório
// faltar, o processo falha logo na inicialização em vez de quebrar depois.
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3333),
  BASE_URL: z.string().default("http://localhost:3333"),
  FRONTEND_URL: z.string().default("http://localhost:3000"),
  APP_NAME: z.string().default("Parachoque & Cia"),
  SUPPORT_EMAIL: z.string().default("contato@parachoqueecia.com.br"),

  DATABASE_URL: z.string(),

  JWT_ACCESS_SECRET: z.string().min(10),
  JWT_REFRESH_SECRET: z.string().min(10),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),

  SEED_ADMIN_NOME: z.string().default("Administrador"),
  SEED_ADMIN_EMAIL: z.string().default("admin@parachoqueecia.com.br"),
  SEED_ADMIN_SENHA: z.string().default("mude-esta-senha"),

  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: z.coerce.boolean().default(false),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().optional().default("Parachoque & Cia <contato@parachoqueecia.com.br>"),

  WHATSAPP_NUMERO: z.string().optional().default(""),

  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  UPLOAD_DIR: z.string().default("uploads"),
  MAX_UPLOAD_MB: z.coerce.number().default(5),

  FACEBOOK_APP_ID: z.string().optional().default(""),
  FACEBOOK_APP_SECRET: z.string().optional().default(""),
  FACEBOOK_REDIRECT_URI: z.string().optional().default(""),
  FACEBOOK_GRAPH_VERSION: z.string().default("v19.0"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Variáveis de ambiente inválidas:", parsed.error.flatten().fieldErrors);
  throw new Error("Configuração de ambiente inválida. Verifique o arquivo .env.");
}

export const env = parsed.data;
