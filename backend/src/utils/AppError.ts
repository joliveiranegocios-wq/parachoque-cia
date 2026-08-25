// Erro de aplicação com status HTTP explícito, usado pelos services/controllers
// para sinalizar falhas de negócio (404, 400, 409...) de forma padronizada.
export class AppError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message);
    this.name = "AppError";
  }

  static notFound(entidade: string) {
    return new AppError(404, `${entidade} não encontrado(a).`);
  }

  static badRequest(message: string) {
    return new AppError(400, message);
  }

  static unauthorized(message = "Não autorizado.") {
    return new AppError(401, message);
  }

  static forbidden(message = "Acesso negado.") {
    return new AppError(403, message);
  }

  static conflict(message: string) {
    return new AppError(409, message);
  }
}
