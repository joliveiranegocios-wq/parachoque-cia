import { AppError } from "./AppError";

describe("AppError", () => {
  it("notFound retorna status 404", () => {
    const erro = AppError.notFound("Cliente");
    expect(erro.statusCode).toBe(404);
    expect(erro.message).toContain("Cliente");
  });

  it("unauthorized retorna status 401 com mensagem padrão", () => {
    const erro = AppError.unauthorized();
    expect(erro.statusCode).toBe(401);
  });

  it("conflict retorna status 409", () => {
    const erro = AppError.conflict("Já existe.");
    expect(erro.statusCode).toBe(409);
    expect(erro.message).toBe("Já existe.");
  });
});
