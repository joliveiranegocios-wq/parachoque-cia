import { execSync } from "child_process";

// Roda uma única vez antes de toda a suíte: aplica o schema atual num banco
// SQLite isolado (prisma/test.db) usado só pelos testes, sem tocar no dev.db.
export default function globalSetup() {
  execSync("npx prisma db push --skip-generate --accept-data-loss", {
    cwd: __dirname + "/..",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "inherit",
  });
}
