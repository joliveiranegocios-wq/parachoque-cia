-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ConfiguracaoEmpresa" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "nome" TEXT NOT NULL DEFAULT 'Parachoque & Cia',
    "telefone" TEXT NOT NULL DEFAULT '',
    "whatsapp" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "endereco" TEXT NOT NULL DEFAULT '',
    "horarioFuncionamento" TEXT NOT NULL DEFAULT '',
    "facebookUrl" TEXT NOT NULL DEFAULT '',
    "instagramUrl" TEXT NOT NULL DEFAULT '',
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_ConfiguracaoEmpresa" ("email", "endereco", "facebookUrl", "horarioFuncionamento", "id", "instagramUrl", "nome", "telefone", "updatedAt", "whatsapp") SELECT "email", "endereco", "facebookUrl", "horarioFuncionamento", "id", "instagramUrl", "nome", "telefone", "updatedAt", "whatsapp" FROM "ConfiguracaoEmpresa";
DROP TABLE "ConfiguracaoEmpresa";
ALTER TABLE "new_ConfiguracaoEmpresa" RENAME TO "ConfiguracaoEmpresa";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
