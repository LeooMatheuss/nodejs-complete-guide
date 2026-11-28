// Middleware genérico: aplica uma função de validação e guarda o resultado em req.valid.
export const validate = (location, parser) => (req, res, next) => {
  req.valid ??= {};
  req.valid[location] = parser(req[location]); // parser lança AppError 400/422
  next();
};
