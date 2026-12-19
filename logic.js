// 동물 퍼즐: pure game logic (no DOM). Loaded by index.html as window.PZ and by tests via require().
(function (root) {
  'use strict';
  const STAGE_W = 1600, STAGE_H = 1000;               // every screen is laid out in this box
  const BOARD = { x: 90, y: 190, w: 700, h: 700 };     // where the picture is rebuilt
  const TRAY = { x: 860, y: 135, w: 700, h: 845 };     // where loose pieces wait

  // Puzzle sizes in the order a child grows into them: [cols, rows].
  const LEVELS = [[2, 2], [3, 3], [4, 4]];

  // Fit the stage to a W x H screen (letterboxed, centred).
  function fitStage(W, H) {
    const S = Math.min(W / STAGE_W, H / STAGE_H);
    return { S, x: (W - STAGE_W * S) / 2, y: (H - STAGE_H * S) / 2 };
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWith(a, rng) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // Inner edges get a random knob direction. h[r][c] is the edge under piece (c, r):
  // +1 means that piece's knob sticks out downwards (the piece below has a hole).
  // v[r][c] is the edge right of piece (c, r): +1 means its knob sticks out to the right.
  function makeEdges(cols, rows, rng) {
    const sign = () => (rng() < 0.5 ? -1 : 1);
    const h = [], v = [];
    for (let r = 0; r < rows - 1; r++) { h.push([]); for (let c = 0; c < cols; c++) h[r].push(sign()); }
    for (let r = 0; r < rows; r++) { v.push([]); for (let c = 0; c < cols - 1; c++) v[r].push(sign()); }
    return { h, v };
  }

  // A piece's four sides, each 0 (flat border), +1 (knob out) or -1 (hole in).
  function sides(c, r, cols, rows, e) {
    return {
      top: r === 0 ? 0 : -e.h[r - 1][c],
      right: c === cols - 1 ? 0 : e.v[r][c],
      bottom: r === rows - 1 ? 0 : e.h[r][c],
      left: c === 0 ? 0 : -e.v[r][c - 1],
    };
  }

  // Knob shape along an edge: u runs across the knob (0.5 is the middle) in units of
  // the knob size, w is how far it sticks out. Symmetric, so the neighbour drawing the
  // same edge backwards with the opposite sign traces exactly the same curve.
  const KNOB = [
    [[0.40, 0.00], [0.42, 0.05], [0.38, 0.10]],
    [[0.33, 0.17], [0.38, 0.25], [0.50, 0.25]],
    [[0.62, 0.25], [0.67, 0.17], [0.62, 0.10]],
    [[0.58, 0.05], [0.60, 0.00], [0.65, 0.00]],
  ];
  const KNOB_OUT = 0.25; // how far a knob reaches, as a share of the knob size

  // Path commands for one edge from (x0,y0) to (x1,y1), clockwise around the piece.
  function edgeCmds(x0, y0, x1, y1, sign, s) {
    const L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    if (!sign) return [['L', x1, y1]];
    const nx = dy * sign, ny = -dx * sign;      // outward normal, flipped for a hole
    const at = (u, w) => { const a = L / 2 + (u - 0.5) * s; const b = w * s; return [x0 + dx * a + nx * b, y0 + dy * a + ny * b]; };
    const out = [['L', ...at(0.35, 0)]];
    for (const seg of KNOB) out.push(['C', ...at(...seg[0]), ...at(...seg[1]), ...at(...seg[2])]);
    out.push(['L', x1, y1]);
    return out;
  }

  // Closed outline of piece (c, r) in board coordinates (cell size cw x ch).
  function piecePath(c, r, cols, rows, cw, ch, e) {
    const s = Math.min(cw, ch), sd = sides(c, r, cols, rows, e);
    const x0 = c * cw, y0 = r * ch, x1 = x0 + cw, y1 = y0 + ch;
    return [['M', x0, y0],
      ...edgeCmds(x0, y0, x1, y0, sd.top, s),
      ...edgeCmds(x1, y0, x1, y1, sd.right, s),
      ...edgeCmds(x1, y1, x0, y1, sd.bottom, s),
      ...edgeCmds(x0, y1, x0, y0, sd.left, s),
      ['Z']];
  }

  // Room a piece needs around its cell for knobs.
  function knobPad(cw, ch) { return Math.ceil(Math.min(cw, ch) * (KNOB_OUT + 0.02)); }

  // Build a puzzle: pieces with their home spot on the stage.
  function makePuzzle(cols, rows, seed) {
    const rng = mulberry32(seed);
    const cw = BOARD.w / cols, ch = BOARD.h / rows, edges = makeEdges(cols, rows, rng);
    const pieces = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      pieces.push({ id: r * cols + c, c, r, path: piecePath(c, r, cols, rows, cw, ch, edges),
        home: { x: BOARD.x + c * cw, y: BOARD.y + r * ch }, placed: false });
    }
    return { cols, rows, cw, ch, pad: knobPad(cw, ch), edges, pieces, rng };
  }

  // Where loose pieces start: one tray slot each, in shuffled order, with a little jiggle
  // so it looks like a pile of pieces rather than a grid.
  function trayPositions(pz, rng) {
    const n = pz.pieces.length, { cw, ch, pad } = pz;
    // pick the tray grid (tc x tr) that leaves the most room per piece
    let best = null;
    for (let tc = 1; tc <= n; tc++) {
      const tr = Math.ceil(n / tc), sw = TRAY.w / tc, sh = TRAY.h / tr;
      const room = Math.min(sw / (cw + pad), sh / (ch + pad));
      if (!best || room > best.room) best = { tc, tr, sw, sh, room };
    }
    const order = shuffleWith([...Array(n).keys()], rng);
    return order.map(slot => {
      const sc = slot % best.tc, sr = Math.floor(slot / best.tc);
      const freeX = Math.max(0, best.sw - cw - 2 * pad), freeY = Math.max(0, best.sh - ch - 2 * pad);
      const x = TRAY.x + sc * best.sw + (best.sw - cw) / 2 + (rng() - 0.5) * freeX;
      const y = TRAY.y + sr * best.sh + (best.sh - ch) / 2 + (rng() - 0.5) * freeY;
      return clampToStage(x, y, pz);
    });
  }

  // Keep a piece (cell origin x,y) fully on the stage, knobs included.
  function clampToStage(x, y, pz) {
    const { cw, ch, pad } = pz;
    return { x: Math.min(Math.max(x, pad), STAGE_W - cw - pad), y: Math.min(Math.max(y, pad), STAGE_H - ch - pad) };
  }

  // Little hands are not precise: a piece snaps home once it is this close.
  function snapDistance(pz) { return Math.max(60, Math.min(pz.cw, pz.ch) * 0.4); }
  function shouldSnap(piece, pos, pz) { return Math.hypot(pos.x - piece.home.x, pos.y - piece.home.y) <= snapDistance(pz); }

  function isSolved(pz) { return pz.pieces.every(p => p.placed); }

  function levelName(i) { const [c, r] = LEVELS[i]; return c * r + '조각'; }

  const api = { STAGE_W, STAGE_H, BOARD, TRAY, LEVELS, KNOB_OUT, fitStage, mulberry32, shuffleWith, makeEdges, sides,
    edgeCmds, piecePath, knobPad, makePuzzle, trayPositions, clampToStage, snapDistance, shouldSnap, isSolved, levelName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PZ = Object.assign(root.PZ || {}, api);
})(this);
