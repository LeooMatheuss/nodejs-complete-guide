/**
 * Exemplo 01 (básico) — Registrando o engine e o perigo da saída sem escape.
 */
import express from 'express';
import path from 'node:path';
import { renderFile } from './engine/mini-engine.js';

const app = express();
app.engine('html', renderFile);
app.set('views', path.join(import.meta.dirname, 'views'));
app.set('view engine', 'html');
app.locals.siteName = 'Guia Node.js'; // global para todos os templates

// Dados vindos de um usuário mal-intencionado:
const attacker = {
  name: '<script>alert("xss")</script>Mallory',
  bio: '<img src=x onerror="alert(document.cookie)">',
};

app.get('/profile', (req, res) => {
  res.locals.requestedAt = new Date().toISOString(); // local desta requisição
  res.render('profile', attacker);
});

const server = app.listen(0, async () => {
  const res = await fetch(`http://localhost:${server.address().port}/profile`);
  console.log('content-type:', res.headers.get('content-type'));
  console.log(await res.text());
  console.log('→ {{ name }} foi ESCAPADO (exibido como texto).');
  console.log('→ {{{ bio }}} NÃO foi escapado: o atributo onerror executaria JavaScript no navegador (XSS).');
  server.close();
  server.closeAllConnections();
});
