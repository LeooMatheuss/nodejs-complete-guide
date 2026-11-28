// Módulo CommonJS (extensão .cjs): usa module.exports.
// Representa uma biblioteca legada que ainda não migrou para ESM.
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

function average(...numbers) {
  if (numbers.length === 0) throw new RangeError('average() exige ao menos um número');
  return sum(...numbers) / numbers.length;
}

module.exports = { sum, average, loadedAs: 'commonjs' };
