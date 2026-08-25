import fs from "fs/promises";
import path from "path";
import { storage } from "./storage";
import { env } from "../config/env";

describe("LocalStorageDriver", () => {
  const arquivo = "teste/arquivo.txt";

  afterAll(async () => {
    await fs.rm(path.resolve(process.cwd(), env.UPLOAD_DIR), { recursive: true, force: true });
  });

  it("salva e lê o mesmo conteúdo de volta", async () => {
    await storage.save(arquivo, Buffer.from("conteudo de teste"));
    const conteudo = await storage.read(arquivo);
    expect(conteudo.toString()).toBe("conteudo de teste");
  });

  it("monta a URL pública a partir do BASE_URL", () => {
    const url = storage.publicUrl(arquivo);
    expect(url).toBe(`${env.BASE_URL}/uploads/teste/arquivo.txt`);
  });

  it("remove o arquivo salvo", async () => {
    await storage.remove(arquivo);
    await expect(storage.read(arquivo)).rejects.toThrow();
  });
});
