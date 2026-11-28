/**
 * Exemplo 01 (básico) — Funções essenciais do módulo path.
 * Usamos path.posix para que a saída seja igual em qualquer sistema operacional.
 */
import path from 'node:path';

const p = path.posix;
const show = (expr, value) => console.log(`${expr.padEnd(48)} → ${JSON.stringify(value)}`);

show("join('src', 'api', '..', 'utils', 'date.js')", p.join('src', 'api', '..', 'utils', 'date.js'));
show("normalize('/var//www/./site/../app/')", p.normalize('/var//www/./site/../app/'));
show("dirname('/srv/app/uploads/foto.png')", p.dirname('/srv/app/uploads/foto.png'));
show("basename('/srv/app/uploads/foto.png')", p.basename('/srv/app/uploads/foto.png'));
show("basename('/srv/app/uploads/foto.png', '.png')", p.basename('/srv/app/uploads/foto.png', '.png'));
show("extname('backup.tar.gz')", p.extname('backup.tar.gz'));
show("extname('.env')", p.extname('.env')); // arquivo oculto sem extensão!
show("relative('/srv/app/src', '/srv/app/public/x')", p.relative('/srv/app/src', '/srv/app/public/x'));
show("isAbsolute('./config.json')", p.isAbsolute('./config.json'));
show("parse('/home/ana/relatorio.final.pdf')", p.parse('/home/ana/relatorio.final.pdf'));
show("format({ dir: '/tmp', name: 'saida', ext: '.csv' })", p.format({ dir: '/tmp', name: 'saida', ext: '.csv' }));
show('sep / delimiter (posix)', [p.sep, p.delimiter]);
show('sep / delimiter (win32)', [path.win32.sep, path.win32.delimiter]);
