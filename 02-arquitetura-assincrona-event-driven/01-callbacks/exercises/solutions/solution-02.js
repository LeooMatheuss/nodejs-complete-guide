/**
 * Solução 02 — series e retry com callbacks
 */
import assert from 'node:assert/strict';

export function series(tasks, done) {
  const results = [];
  let index = 0;

  function next() {
    if (index === tasks.length) return done(null, results);
    const task = tasks[index++];
    task((err, value) => {
      if (err) return done(err); // para no primeiro erro
      results.push(value);
      next();
    });
  }
  // Adia o início: garante que até series([]) seja assíncrono (sem Zalgo).
  process.nextTick(next);
}

export function retry(times, task, done) {
  if (!Number.isInteger(times) || times < 1) {
    return process.nextTick(done, new RangeError('times deve ser inteiro ≥ 1'));
  }
  let attempt = 0;
  function tryOnce() {
    attempt++;
    task((err, value) => {
      if (!err) return done(null, value);
      if (attempt >= times) return done(err); // último erro
      tryOnce();
    });
  }
  tryOnce();
}

const delayed = (value, ms, fail = false) => (cb) => setTimeout(() => (fail ? cb(new Error(value)) : cb(null, value)), ms);

let syncFlag = true;
series([], (err, res) => {
  assert.equal(syncFlag, false, 'series([]) deve ser assíncrono');
  assert.deepEqual(res, []);
});
syncFlag = false;

series([delayed('a', 30), delayed('b', 5), delayed('c', 10)], (err, res) => {
  assert.ifError(err);
  assert.deepEqual(res, ['a', 'b', 'c']);

  let doneCalls = 0;
  series([delayed('x', 5), delayed('boom', 5, true), delayed('never', 5)], (err) => {
    doneCalls++;
    assert.equal(err.message, 'boom');
    setTimeout(() => assert.equal(doneCalls, 1), 30);

    let attempts = 0;
    const flaky = (cb) => setTimeout(() => (++attempts < 3 ? cb(new Error(`falha ${attempts}`)) : cb(null, 'ok')), 5);
    retry(5, flaky, (err, value) => {
      assert.ifError(err);
      assert.equal(value, 'ok');
      assert.equal(attempts, 3);

      retry(2, delayed('sempre falha', 1, true), (err) => {
        assert.equal(err.message, 'sempre falha');
        console.log('✔ solução 02');
      });
    });
  });
});
