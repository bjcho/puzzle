// Checks that what the page loads exists and is kept for offline play.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

function shell() {
  const ctx = { self: { addEventListener() {} } };
  vm.runInNewContext(read('sw.js') + ';this.SHELL=SHELL;this.VERSION=VERSION;', ctx);
  return ctx;
}

test('every file in the offline list exists', () => {
  for (const f of shell().SHELL) if (f !== './') assert.ok(fs.existsSync(path.join(ROOT, f)), f);
});

test('every script and icon the page uses is in the offline list', () => {
  const html = read('index.html'), list = shell().SHELL;
  const used = [...html.matchAll(/(?:src|href)="([^"#:]+\.(?:js|png|webmanifest))"/g)].map(m => './' + m[1]);
  assert.ok(used.length >= 4);
  for (const u of used) assert.ok(list.includes(u), u + ' is cached');
});

test('manifest icons exist', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(ROOT, i.src)), i.src);
  assert.strictEqual(m.orientation, 'landscape');
});

test('every animal has a name and a square picture', () => {
  const { ANIMALS } = require('../art.js');
  assert.ok(ANIMALS.length >= 8);
  assert.strictEqual(new Set(ANIMALS.map(a => a.id)).size, ANIMALS.length);
  for (const a of ANIMALS) {
    assert.ok(a.name);
    const s = a.svg();
    assert.match(s, /^<svg [^>]*viewBox="0 0 600 600"/);
    assert.ok(!/undefined|NaN/.test(s), a.id + ' has no broken numbers');
    assert.strictEqual(s, a.svg(), 'built once');
  }
});
