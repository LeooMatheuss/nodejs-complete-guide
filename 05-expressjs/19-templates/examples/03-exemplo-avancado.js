/**
 * Exemplo 03 (avançado) — Formulário, validação, Post/Redirect/Get e flash.
 *
 * - GET  /contact : exibe o formulário (e a mensagem flash, se houver)
 * - POST /contact : valida; com erro → reexibe (422) mantendo os valores;
 *                   sem erro → grava e redireciona (303) para GET /contact
 * A mensagem "flash" viaja em um cookie assinado com HMAC e é consumida
 * na próxima página (padrão usado por frameworks como Rails/Laravel).
 */
import express from 'express';
import path from 'node:path';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { renderFile } from './engine/mini-engine.js';

const SECRET = randomBytes(32); // em produção: variável de ambiente
const sign = (v) => `${Buffer.from(v).toString('base64url')}.${createHmac('sha256', SECRET).update(v).digest('base64url')}`;
function unsign(cookie) {
  const [data, sig] = String(cookie ?? '').split('.');
  if (!data || !sig) return null;
  const value = Buffer.from(data, 'base64url').toString('utf8');
  const expected = Buffer.from(createHmac('sha256', SECRET).update(value).digest('base64url'));
  const received = Buffer.from(sig);
  return expected.length === received.length && timingSafeEqual(expected, received) ? value : null;
}
const readCookie = (req, name) => (req.get('cookie') ?? '').split(';').map((c) => c.trim().split('=')).find(([k]) => k === name)?.[1];

const messages = [];
const app = express();
app.engine('html', renderFile);
app.set('views', path.join(import.meta.dirname, 'views'));
app.set('view engine', 'html');
app.locals.siteName = 'Contato';
app.locals.year = 2026;
app.use(express.urlencoded({ extended: false, limit: '10kb' })); // formulários HTML

// Middleware de flash: lê, disponibiliza em res.locals e apaga o cookie.
app.use((req, res, next) => {
  const flash = unsign(readCookie(req, 'flash'));
  if (flash) {
    res.locals.flash = flash;
    res.clearCookie('flash');
  }
  res.flash = (msg) => res.cookie('flash', sign(msg), { httpOnly: true, sameSite: 'lax', maxAge: 10_000 });
  next();
});

app.get('/contact', (req, res) => res.render('contact', { title: 'Contato', values: {}, layout: 'layout' }));

app.post('/contact', (req, res) => {
  const values = { name: (req.body?.name ?? '').trim(), email: (req.body?.email ?? '').trim(), message: (req.body?.message ?? '').trim() };
  const errors = [];
  if (values.name.length < 2) errors.push('Informe seu nome.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.push('E-mail inválido.');
  if (values.message.length < 10) errors.push('A mensagem precisa de pelo menos 10 caracteres.');
  if (errors.length) return res.status(422).render('contact', { title: 'Contato', values, errors, layout: 'layout' });

  messages.push(values);
  res.flash(`Obrigado, ${values.name}! Mensagem recebida.`);
  res.redirect(303, '/contact'); // 303: o navegador faz GET na próxima requisição
});

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const form = (data) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data), redirect: 'manual' });
  const extract = (html, re) => [...html.matchAll(re)].map((m) => m[1]);

  // 1) Envio inválido: 422, erros listados e valores preservados (e escapados!).
  let res = await fetch(`${base}/contact`, form({ name: 'A', email: 'nao-é-email', message: '<b>oi</b>' }));
  let html = await res.text();
  console.log('1) POST inválido →', res.status);
  console.log('   erros  :', extract(html, /<li>(.*?)<\/li>/g));
  console.log('   valores:', extract(html, /value="(.*?)"/g), '| textarea:', extract(html, /<textarea name="message">(.*?)<\/textarea>/g));

  // 2) Envio válido: 303 + cookie flash.
  res = await fetch(`${base}/contact`, form({ name: 'Ana', email: 'ana@exemplo.com', message: 'Gostaria de saber mais.' }));
  const cookie = res.headers.get('set-cookie').split(';')[0];
  console.log('2) POST válido   →', res.status, 'Location:', res.headers.get('location'), '| cookie:', cookie.slice(0, 20) + '…');

  // 3) GET após o redirect: mostra o flash uma única vez.
  res = await fetch(`${base}/contact`, { headers: { cookie } });
  html = await res.text();
  console.log('3) GET /contact  →', res.status, '| flash:', extract(html, /<p class="flash">(.*?)<\/p>/g));
  console.log('   cookie apagado?', /flash=;/.test(res.headers.get('set-cookie') ?? ''));

  // 4) Cookie forjado é ignorado.
  res = await fetch(`${base}/contact`, { headers: { cookie: `flash=${Buffer.from('Você ganhou um prêmio!').toString('base64url')}.assinatura-falsa` } });
  console.log('4) flash forjado →', extract(await res.text(), /<p class="flash">(.*?)<\/p>/g).length ? 'exibido (ruim!)' : 'ignorado');
  console.log('mensagens gravadas:', messages.length);
  server.close();
  server.closeAllConnections();
});
