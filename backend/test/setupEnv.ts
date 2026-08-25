// Executado antes de cada arquivo de teste carregar seus módulos: garante
// que src/config/env.ts encontre variáveis válidas e que o Prisma aponte
// para o banco SQLite isolado de testes (ver test/globalSetup.ts).
process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test.db";
process.env.JWT_ACCESS_SECRET = "segredo-de-teste-access-0000000000";
process.env.JWT_REFRESH_SECRET = "segredo-de-teste-refresh-0000000000";
process.env.JWT_ACCESS_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_EXPIRES_IN = "7d";
process.env.SMTP_HOST = "";
process.env.UPLOAD_DIR = "test-uploads";
