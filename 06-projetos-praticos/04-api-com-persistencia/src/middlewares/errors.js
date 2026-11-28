// Erros da aplicação e tratador central.
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const notFound = (message) => new AppError(404, 'NOT_FOUND', message);

export function notFoundHandler(req, res, next) {
  next(notFound(`rota ${req.method} ${req.originalUrl} não encontrada`));
}

export function errorHandler({ logger = console } = {}) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    let error = err;
    if (!(err instanceof AppError)) {
      if (err.type === 'entity.parse.failed') error = new AppError(400, 'INVALID_JSON', 'JSON malformado');
      else if (err.type === 'entity.too.large') error = new AppError(413, 'PAYLOAD_TOO_LARGE', 'corpo grande demais');
      else if (err.status === 415 || err.type === 'encoding.unsupported') error = new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', err.message);
      else error = new AppError(500, 'INTERNAL', 'erro interno');
    }
    if (error.status >= 500) logger.error?.(`[${req.id}]`, err);
    if (res.headersSent) return req.socket.destroy();
    res.status(error.status).json({
      error: { code: error.code, message: error.message, ...(error.details && { details: error.details }), requestId: req.id },
    });
  };
}
