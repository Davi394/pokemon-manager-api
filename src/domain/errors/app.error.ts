// Erro base da aplicação. Herda de Error para ser aceito por bibliotecas
// (como o cors) e para mostrar o stack trace nos logs.
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 400, details?: unknown) {
    super(message);
    this.name = this.constructor.name; // ex.: "ForbiddenError"
    this.statusCode = statusCode;
    this.details = details;
  }
}
