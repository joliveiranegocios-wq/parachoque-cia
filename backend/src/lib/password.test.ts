import { comparePassword, hashPassword } from "./password";

describe("password", () => {
  it("gera um hash diferente da senha original", async () => {
    const hash = await hashPassword("minhaSenha123");
    expect(hash).not.toBe("minhaSenha123");
  });

  it("valida a senha correta", async () => {
    const hash = await hashPassword("minhaSenha123");
    await expect(comparePassword("minhaSenha123", hash)).resolves.toBe(true);
  });

  it("rejeita a senha incorreta", async () => {
    const hash = await hashPassword("minhaSenha123");
    await expect(comparePassword("senhaErrada", hash)).resolves.toBe(false);
  });
});
