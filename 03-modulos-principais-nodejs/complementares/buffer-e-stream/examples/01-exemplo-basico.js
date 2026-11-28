/**
 * Exemplo 01 (básico) — Buffer: bytes, encodings e leitura binária.
 */
const text = 'Olá, Node! 🚀';
const buf = Buffer.from(text, 'utf8');

console.log('texto              :', text);
console.log('caracteres (length):', text.length, '← unidades UTF-16 (o emoji conta 2)');
console.log('bytes (UTF-8)      :', buf.length, `(Buffer.byteLength = ${Buffer.byteLength(text)})`);
console.log('bytes              :', buf);
console.log('hex                :', buf.toString('hex'));
console.log('base64             :', buf.toString('base64'));
console.log('base64url          :', buf.toString('base64url'), '← sem + / =, seguro para URLs');
console.log('ida e volta        :', Buffer.from(buf.toString('base64'), 'base64').toString('utf8'));

// subarray NÃO copia: as duas variáveis enxergam a mesma memória.
const original = Buffer.from('abcdef');
const slice = original.subarray(0, 3);
slice[0] = 0x41; // 'A'
console.log('\nsubarray compartilha:', original.toString(), '← o original mudou!');
const copy = Buffer.from(original.subarray(0, 3)); // cópia explícita
copy[0] = 0x5a; // 'Z'
console.log('cópia independente  :', original.toString(), copy.toString());

// alloc zera a memória; allocUnsafe pode conter lixo de memória antiga (mais rápido).
console.log('\nBuffer.alloc(4)     :', Buffer.alloc(4));

// Leitura binária: cabeçalho de um PNG (assinatura + tamanho do primeiro chunk).
const pngHeader = Buffer.from('89504e470d0a1a0a0000000d4948445200000280000001e0', 'hex');
const isPng = pngHeader.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
console.log('\né PNG?              :', isPng);
console.log('largura × altura    :', pngHeader.readUInt32BE(16), '×', pngHeader.readUInt32BE(20)); // big-endian
console.log('concat              :', Buffer.concat([Buffer.from('Node'), Buffer.from('.js')]).toString());
