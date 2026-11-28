/**
 * Exemplo 01 (básico) — on, once, off, prependListener e emit síncrono.
 */
import { EventEmitter } from 'node:events';

const door = new EventEmitter();

// on: escuta todas as emissões.
door.on('open', (who) => console.log(`[log] porta aberta por ${who}`));

// once: escuta apenas a primeira emissão e se remove.
door.once('open', () => console.log('[boas-vindas] primeira abertura do dia!'));

// prependListener: entra no INÍCIO da lista de listeners.
door.prependListener('open', () => console.log('[segurança] verificando credencial…'));

// off exige a MESMA referência de função usada no on.
const alarm = () => console.log('[alarme] disparado!');
door.on('open', alarm);

console.log('emit #1 retornou', door.emit('open', 'Ana'));
door.off('open', alarm);
console.log('emit #2 retornou', door.emit('open', 'Bruno'));
console.log('listeners de "open" agora:', door.listenerCount('open'));
console.log('emit de evento sem listeners retornou', door.emit('close'));

// emit é SÍNCRONO: o listener roda antes da linha seguinte ao emit.
door.on('ring', () => console.log('  (dentro do listener)'));
console.log('antes do emit');
door.emit('ring');
console.log('depois do emit');
