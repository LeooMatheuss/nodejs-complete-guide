// Erros de aplicação e tratamento centralizado.

/** Erro com status HTTP, código estável (para clientes) e detalhes opcionais. */
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** 404 para qualquer rota não registrada (coloque depois das rotas). */
export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', `rota ${req.method} ${req.originalUrl} não encontrada`));
}

/**
 * Tratador de erros central: formato único, sem vazar detalhes internos.
 * Também traduz erros conhecidos do Express (JSON inválido, corpo grande).
 */
export function errorHandler({ log = console.error } = {}) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    let error = err;
    if (!(err instanceof AppError)) {
      if (err.type === 'entity.parse.failed') error = new AppError(400, 'INVALID_JSON', 'JSON malformado');
      else if (err.type === 'entity.too.large') error = new AppError(413, 'PAYLOAD_TOO_LARGE', 'corpo da requisição grande demais');
      else error = new AppError(500, 'INTERNAL', 'erro interno');
    }
    if (error.status >= 500) log(`[${req.id ?? '-'}]`, err); // o erro ORIGINAL vai para o log
    if (res.headersSent) return; // resposta já começou: só podemos encerrar a conexão
    res.status(error.status).json({
      error: { code: error.code, message: error.message, ...(error.details && { details: error.details }), requestId: req.id },
    });
  };
}
