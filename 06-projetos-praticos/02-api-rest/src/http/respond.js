// Utilitários de resposta.
export function sendJson(res, status, data, headers = {}) {
  if (status === 204) {
    res.writeHead(204, headers).end();
    return;
  }
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

export function sendError(res, error, requestId) {
  const status = error.status ?? 500;
  const internal = status >= 500;
  sendJson(
    res,
    status,
    {
      error: {
        code: internal ? 'INTERNAL' : error.code,
        message: internal ? 'erro interno' : error.message,
        ...(error.details && !internal && { details: error.details }),
        requestId,
      },
    },
    error.headers,
  );
}
