/**
 * Exemplo 02 (intermediário) — createApp(), configurações, 404 e erro padrão.
 */
import express from 'express';

/** Fábrica da aplicação: sem listen, sem efeitos colaterais → fácil de testar. */
export function createApp({ trustProxy = false } = {}) {
  const app = express();
  app.disable('x-powered-by'); // não anuncia "X-Powered-By: Express"
  app.set('trust proxy', trustProxy); // só true/número/IPs se houver proxy confiável na frente
  app.set('json spaces', process.env.NODE_ENV === 'production' ? 0 : 2);

  app.use(express.json({ limit: '10kb' }));

  app.get('/info', (req, res) => {
    res.json({ ip: req.ip, protocol: req.protocol, path: req.path, originalUrl: req.originalUrl });
  });

  app.get('/boom', () => {
    throw new Error('falha inesperada'); // vai para o tratador de erros
  });

  // 404 personalizado: middleware registrado DEPOIS de todas as rotas.
  app.use((req, res) => {
    res.status(404).json({ error: 'rota não encontrada', path: req.originalUrl });
  });

  // Tratador de erros: 4 argumentos.
  app.use((err, req, res, next) => {
    const status = err.status ?? err.statusCode ?? 500;
    // express.json gera erros com status 400 (JSON inválido) e 413 (corpo grande).
    res.status(status).json({ error: status < 500 ? err.message : 'erro interno' });
  });
  return app;
}

const app = createApp({ trustProxy: 'loopback' }); // confia apenas em proxies em 127.0.0.1/::1
const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const show = async (label, res) => {
    console.log(`${label.padEnd(36)} → ${res.status} x-powered-by=${res.headers.get('x-powered-by') ?? '(ausente)'}`);
    console.log(`   ${(await res.text()).replace(/\s+/g, ' ')}`);
  };
  await show('GET /info?x=1', await fetch(`${base}/info?x=1`));
  await show('GET /info com X-Forwarded-For (proxy local)', await fetch(`${base}/info`, { headers: { 'x-forwarded-for': '203.0.113.7', 'x-forwarded-proto': 'https' } }));
  await show('GET /boom', await fetch(`${base}/boom`));
  await show('POST /info com JSON inválido', await fetch(`${base}/info`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{ruim' }));
  await show('POST corpo de 20kb (limite 10kb)', await fetch(`${base}/info`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ x: 'a'.repeat(20_000) }) }));
  await show('GET /nada', await fetch(`${base}/nada`));
  server.close();
  server.closeAllConnections();
});
