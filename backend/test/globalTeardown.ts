import fs from "fs";
import path from "path";

// Remove o banco de testes ao final da suíte para começar sempre do zero.
export default function globalTeardown() {
  const testDb = path.join(__dirname, "..", "prisma", "test.db");
  fs.rmSync(testDb, { force: true });
  fs.rmSync(`${testDb}-journal`, { force: true });
}
