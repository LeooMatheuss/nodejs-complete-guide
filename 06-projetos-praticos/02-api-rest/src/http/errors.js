// Erro HTTP com código estável para clientes e detalhes opcionais.
export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (message, details) => new HttpError(400, 'BAD_REQUEST', message, details);
export const notFound = (message = 'recurso não encontrado') => new HttpError(404, 'NOT_FOUND', message);
export const unprocessable = (details) => new HttpError(422, 'VALIDATION_FAILED', 'dados inválidos', details);
