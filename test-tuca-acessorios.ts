import assert from 'node:assert/strict';
import { accessoryForDate } from './lib/tucaAcessorios';

const on = (month: number, day: number) => accessoryForDate(new Date(2026, month - 1, day, 12));

assert.equal(on(12, 9), null);
assert.equal(on(12, 10), 'natal');
assert.equal(on(12, 26), 'natal');
assert.equal(on(12, 27), null);
assert.equal(on(12, 31), 'festa');
assert.equal(on(1, 1), 'festa');
assert.equal(on(1, 2), null);
assert.equal(on(3, 20), 'boina');
assert.equal(on(6, 12), null);
assert.equal(on(6, 24), 'junina');
assert.equal(on(7, 14), 'boina');
assert.equal(on(10, 31), 'bruxa');
assert.equal(on(11, 1), null);

console.log('Acessórios do Tuca: ok');
