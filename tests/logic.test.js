const test = require('node:test');
const assert = require('node:assert');
const P = require('../logic.js');

const near = (a, b) => Math.abs(a - b) < 1e-6;

test('fitStage keeps the whole stage on iPad screens', () => {
  for (const [W, H] of [[1133, 744], [1133, 700], [1180, 820], [1024, 768], [1366, 1024]]) {
    const f = P.fitStage(W, H);
    assert.ok(P.STAGE_W * f.S <= W + 1e-6 && P.STAGE_H * f.S <= H + 1e-6);
    assert.ok(f.x >= -1e-6 && f.y >= -1e-6);
  }
});

test('levels start at 2x2 and only grow', () => {
  assert.deepStrictEqual(P.LEVELS[0], [2, 2]);
  for (let i = 1; i < P.LEVELS.length; i++) assert.ok(P.LEVELS[i][0] * P.LEVELS[i][1] > P.LEVELS[i - 1][0] * P.LEVELS[i - 1][1]);
  assert.strictEqual(P.levelName(0), '4조각');
});

test('neighbours fit: a knob always meets a hole, and the border is flat', () => {
  for (const [cols, rows] of P.LEVELS) {
    const e = P.makeEdges(cols, rows, P.mulberry32(cols * 10 + rows));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const s = P.sides(c, r, cols, rows, e);
      if (r === 0) assert.strictEqual(s.top, 0);
      if (c === 0) assert.strictEqual(s.left, 0);
      if (r === rows - 1) assert.strictEqual(s.bottom, 0);
      if (c === cols - 1) assert.strictEqual(s.right, 0);
      if (c < cols - 1) { const n = P.sides(c + 1, r, cols, rows, e); assert.strictEqual(s.right, -n.left); assert.notStrictEqual(s.right, 0); }
      if (r < rows - 1) { const n = P.sides(c, r + 1, cols, rows, e); assert.strictEqual(s.bottom, -n.top); assert.notStrictEqual(s.bottom, 0); }
    }
  }
});

test('a shared edge is the same curve seen from both pieces', () => {
  // right edge of the left piece, drawn top->bottom, vs left edge of the right piece, drawn bottom->top
  const a = P.edgeCmds(100, 0, 100, 100, 1, 100);
  const b = P.edgeCmds(100, 100, 100, 0, -1, 100);
  // all points of an edge (start, anchors and Bezier controls), as a sorted list
  const pts = (x0, y0, cmds) => {
    const out = [[x0, y0]];
    for (const c of cmds) for (let i = 1; i < c.length; i += 2) out.push([c[i], c[i + 1]]);
    return out.map(([x, y]) => `${x.toFixed(6)},${y.toFixed(6)}`).sort();
  };
  assert.deepStrictEqual(pts(100, 0, a), pts(100, 100, b));
});

test('knobs stick out of the cell by the knob depth, holes cut in', () => {
  const out = P.edgeCmds(0, 0, 100, 0, 1, 100);   // top edge, knob up (negative y)
  const ys = out.flatMap(c => c.slice(1).filter((_, i) => i % 2 === 1));
  assert.ok(near(Math.min(...ys), -100 * P.KNOB_OUT));
  const hole = P.edgeCmds(0, 0, 100, 0, -1, 100);
  const hy = hole.flatMap(c => c.slice(1).filter((_, i) => i % 2 === 1));
  assert.ok(near(Math.max(...hy), 100 * P.KNOB_OUT));
  assert.deepStrictEqual(P.edgeCmds(0, 0, 100, 0, 0, 100), [['L', 100, 0]]);
});

test('piece outline is closed and starts and ends at its corner', () => {
  const pz = P.makePuzzle(3, 3, 7);
  for (const p of pz.pieces) {
    assert.strictEqual(p.path[0][0], 'M');
    assert.strictEqual(p.path[p.path.length - 1][0], 'Z');
    const last = p.path[p.path.length - 2];
    assert.ok(near(last[last.length - 2], p.path[0][1]) && near(last[last.length - 1], p.path[0][2]));
  }
});

test('pieces tile the board exactly', () => {
  for (const [cols, rows] of P.LEVELS) {
    const pz = P.makePuzzle(cols, rows, 3);
    assert.strictEqual(pz.pieces.length, cols * rows);
    const last = pz.pieces[pz.pieces.length - 1];
    assert.ok(near(last.home.x + pz.cw, P.BOARD.x + P.BOARD.w) && near(last.home.y + pz.ch, P.BOARD.y + P.BOARD.h));
    // knob padding covers the deepest knob
    assert.ok(pz.pad >= Math.min(pz.cw, pz.ch) * P.KNOB_OUT);
  }
});

test('loose pieces start in the tray, on the stage, never on the board', () => {
  for (const [cols, rows] of P.LEVELS) for (let seed = 1; seed < 20; seed++) {
    const pz = P.makePuzzle(cols, rows, seed);
    const pos = P.trayPositions(pz, P.mulberry32(seed));
    assert.strictEqual(pos.length, pz.pieces.length);
    for (const q of pos) {
      assert.ok(q.x - pz.pad >= -1e-6 && q.y - pz.pad >= -1e-6 && q.x + pz.cw + pz.pad <= P.STAGE_W + 1e-6 && q.y + pz.ch + pz.pad <= P.STAGE_H + 1e-6);
      assert.ok(q.x + pz.cw / 2 > P.BOARD.x + P.BOARD.w, 'piece centre is right of the board');
    }
  }
});

test('tray slots give every piece its own spot (no piece hides another)', () => {
  for (const [cols, rows] of P.LEVELS) {
    const pz = P.makePuzzle(cols, rows, 5);
    const pos = P.trayPositions(pz, P.mulberry32(9));
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
      const dx = Math.abs(pos[i].x - pos[j].x), dy = Math.abs(pos[i].y - pos[j].y);
      assert.ok(dx > pz.cw * 0.5 || dy > pz.ch * 0.5, `${cols}x${rows}: pieces ${i},${j} overlap a lot`);
    }
  }
});

test('snapping is generous but not from across the board', () => {
  const pz = P.makePuzzle(2, 2, 1), p = pz.pieces[0];
  assert.ok(P.shouldSnap(p, { x: p.home.x + 50, y: p.home.y - 30 }, pz));
  assert.ok(!P.shouldSnap(p, { x: p.home.x + pz.cw, y: p.home.y }, pz));
  const big = P.makePuzzle(4, 4, 1);
  assert.ok(P.snapDistance(big) >= 60);
});

test('solved only when every piece is placed', () => {
  const pz = P.makePuzzle(2, 2, 1);
  assert.ok(!P.isSolved(pz));
  pz.pieces.forEach(p => { p.placed = true; });
  assert.ok(P.isSolved(pz));
});
