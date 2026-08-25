import { prisma } from "../../lib/prisma";
import { hashPassword } from "../../lib/password";
import * as authService from "./service";

describe("auth service", () => {
  const email = "teste-auth@parachoqueecia.com.br";
  const senha = "senhaValida123";

  beforeAll(async () => {
    const senhaHash = await hashPassword(senha);
    await prisma.user.create({
      data: { nome: "Usuário de Teste", email, senhaHash, role: "ADMIN" },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("faz login com credenciais válidas e emite tokens", async () => {
    const resultado = await authService.login({ email, senha });
    expect(resultado.accessToken).toBeTruthy();
    expect(resultado.refreshToken).toBeTruthy();
    expect(resultado.usuario.email).toBe(email);
  });

  it("rejeita login com senha incorreta", async () => {
    await expect(authService.login({ email, senha: "senhaErrada" })).rejects.toThrow();
  });

  it("rejeita login com e-mail inexistente", async () => {
    await expect(authService.login({ email: "nao-existe@x.com", senha })).rejects.toThrow();
  });

  it("renova o refresh token e revoga o anterior (rotação)", async () => {
    const primeiroLogin = await authService.login({ email, senha });
    const renovado = await authService.refresh(primeiroLogin.refreshToken);

    expect(renovado.refreshToken).not.toBe(primeiroLogin.refreshToken);

    // O token antigo, já revogado pela rotação, não deve mais funcionar.
    await expect(authService.refresh(primeiroLogin.refreshToken)).rejects.toThrow();
  });

  it("invalida a sessão após logout", async () => {
    const loginResult = await authService.login({ email, senha });
    await authService.logout(loginResult.refreshToken);
    await expect(authService.refresh(loginResult.refreshToken)).rejects.toThrow();
  });
});
