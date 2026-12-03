/* Herní engine automatu "Markovy franky" – stejná pravidla jsou v supabase/schema.sql */
(function (root) {
  const SYMBOLS = ['CHERRY', 'ORANGE', 'LEMON', 'GRAPE', 'MELON', 'BANANA', 'STRAWBERRY', 'PLUM', 'PINEAPPLE', 'BELL', 'COLA', 'SEVEN', 'KNIGHT', 'DIAMOND', 'WILD', 'SCATTER'];
  const REGULAR = ['CHERRY', 'ORANGE', 'LEMON', 'GRAPE', 'MELON', 'BANANA', 'STRAWBERRY', 'PLUM', 'PINEAPPLE', 'BELL', 'COLA', 'SEVEN', 'KNIGHT', 'DIAMOND'];
  // výplata = násobek celé sázky za každou kombinaci; [3 sloupce, 4 sloupce]
  const PAYS = { CHERRY: [2, 3], ORANGE: [2, 3], LEMON: [2, 3], GRAPE: [2, 3], MELON: [2, 3], BANANA: [2, 3], STRAWBERRY: [2, 3], PLUM: [2, 3], PINEAPPLE: [2, 3], BELL: [3, 6], COLA: [3, 6], SEVEN: [4, 8], KNIGHT: [5, 10], DIAMOND: [10, 20], WILD: [10, 20] };
  const WEIGHTS = { CHERRY: 70, ORANGE: 70, LEMON: 70, GRAPE: 70, MELON: 70, BANANA: 70, STRAWBERRY: 70, PLUM: 70, PINEAPPLE: 70, BELL: 60, COLA: 60, SEVEN: 50, KNIGHT: 40, DIAMOND: 25, WILD: 22, SCATTER: 19 }; // RTP ≈ 94 %
  const CFG = { cols: 4, rows: 3, BET_DIVISOR: 1, BETS: [2, 10, 20, 30, 40, 50, 60, 80, 100, 200, 500, 1000], FS3: 10, FS4: 15, FS_PER_SCATTER: 3, FS_MAX: 100 };

  function setWeights(w) { Object.assign(WEIGHTS, w); }

  function draw(rng, noScatter) {
    let total = 0;
    for (const s of SYMBOLS) if (!(noScatter && s === 'SCATTER')) total += WEIGHTS[s];
    let r = rng() * total;
    for (const s of SYMBOLS) {
      if (noScatter && s === 'SCATTER') continue;
      r -= WEIGHTS[s];
      if (r < 0) return s;
    }
    return 'CHERRY';
  }

  // grid[col][row]; scatter max. jednou ve sloupci
  function makeGrid(rng) {
    const g = [];
    for (let c = 0; c < CFG.cols; c++) {
      const col = []; let hasSc = false;
      for (let r = 0; r < CFG.rows; r++) {
        const s = draw(rng, hasSc);
        if (s === 'SCATTER') hasSc = true;
        col.push(s);
      }
      g.push(col);
    }
    return g;
  }

  function evaluate(g, bet) {
    const lineBet = bet / CFG.BET_DIVISOR;
    const wins = []; let total = 0;
    const cnt = (c, s) => g[c].filter(x => x === s).length;
    const lineFor = (sym, test) => {
      const c = [];
      for (let i = 0; i < CFG.cols; i++) { const n = g[i].filter(test).length; if (!n) break; c.push(n); }
      return c;
    };
    for (const s of REGULAR) {
      const c = lineFor(s, x => x === s || x === 'WILD');
      const L = c.length;
      if (L < 3) continue;
      let pc = 1, pw = 1;
      for (let i = 0; i < L; i++) { pc *= c[i]; pw *= cnt(i, 'WILD'); }
      const ways = pc - pw;
      if (ways <= 0) continue;
      const amount = ways * PAYS[s][L - 3] * lineBet;
      total += amount;
      const cells = [];
      for (let i = 0; i < L; i++) for (let r = 0; r < CFG.rows; r++) if (g[i][r] === s || g[i][r] === 'WILD') cells.push([i, r]);
      wins.push({ symbol: s, length: L, ways, amount, cells });
    }
    const w = lineFor('WILD', x => x === 'WILD');
    if (w.length >= 3) {
      const ways = w.reduce((a, b) => a * b, 1);
      const amount = ways * PAYS.WILD[w.length - 3] * lineBet;
      total += amount;
      const cells = [];
      for (let i = 0; i < w.length; i++) for (let r = 0; r < CFG.rows; r++) if (g[i][r] === 'WILD') cells.push([i, r]);
      wins.push({ symbol: 'WILD', length: w.length, ways, amount, cells });
    }
    let scatters = 0; const scCells = [];
    for (let i = 0; i < CFG.cols; i++) for (let r = 0; r < CFG.rows; r++) if (g[i][r] === 'SCATTER') { scatters++; scCells.push([i, r]); }
    return { total: Math.round(total), wins, scatters, scCells };
  }

  // jedna otáčka; inFreeSpins = zda jde o volnou otáčku
  function spin(rng, bet, inFreeSpins) {
    const grid = makeGrid(rng);
    const ev = evaluate(grid, bet);
    let freeSpinsWon = 0;
    if (inFreeSpins) freeSpinsWon = ev.scatters * CFG.FS_PER_SCATTER;
    else if (ev.scatters >= 4) freeSpinsWon = CFG.FS4;
    else if (ev.scatters === 3) freeSpinsWon = CFG.FS3;
    return { grid, win: ev.total, wins: ev.wins, scatters: ev.scatters, scCells: ev.scCells, freeSpinsWon };
  }


  // ===== Gerard 777: 3 válce × 3 řady, 3 linie, WILD (W) jen na válcích 1–2; RTP: linie 83 % + jackpot 10 % + vklad banku ~1 % =====
  const G = {
    STRIPS: ['CHGBPBWPBCGHPHPWPGBWGTSBCBHGSCWH', 'BHSWHCPHBCPBHPGPTGCGPWGPSBHGBCBH', 'SPCBPHCPGHGTBCPHGPHBPGBGSHBHCBGB'],
    PAY: { T: 10, S: 5, C: 4, B: 2, H: 2, P: 2, G: 2 },
    JP_DIV: 100000, JP_SEED: 1000, JP_SHARE: 0.1,
    line(a, b, c) {
      let s = null, w = 0;
      for (const x of [a, b, c]) { if (x === 'W') w++; else if (s === null) s = x; else if (s !== x) return 0; }
      return s === null ? 0 : G.PAY[s] * Math.pow(2, w);
    },
    // grid[col][row]; jackpot = vynucené W W W v prostřední řadě
    spin(rng, bet, jackpot) {
      const grid = G.STRIPS.map(st => { const k = Math.floor(rng() * 32); return [-1, 0, 1].map(o => st[(k + o + 32) % 32]); });
      if (jackpot) for (let c = 0; c < 3; c++) grid[c][1] = 'W';
      const lines = []; let win = 0;
      for (let r = 0; r < 3; r++) { const m = G.line(grid[0][r], grid[1][r], grid[2][r]); if (m) { win += m * bet; lines.push({ row: r, mult: m, amount: m * bet }); } }
      return { grid, lines, win };
    }
  };

  // ===== Fruit 246: 5 válců × 4 řady, každá kombinace zvlášť, sticky WILD respiny s násobičem, RTP ≈ 97 % =====
  const F = {
    SYMS: ['7','Z','M','G','P','O','L','C','W','X'],
    REG: ['7','Z','M','G','P','O','L','C'],
    PAY: { '7': [0.4, 2, 8], Z: [0.3, 1, 4], M: [0.2, 0.7, 3], G: [0.2, 0.5, 2], P: [0.1, 0.4, 1], O: [0.1, 0.4, 1], L: [0.08, 0.3, 0.8], C: [0.08, 0.3, 0.8] },
    W: { '7': 350, Z: 500, M: 700, G: 900, P: 1200, O: 1200, L: 1300, C: 1300, W: 12, X: 140 },  // RTP ≈ 94 % FS: { 3: 20, 4: 30, 5: 50 },
    draw(rng, noX) { let t = 0; for (const s of F.SYMS) if (!(noX && s === 'X')) t += F.W[s]; let r = rng() * t;
      for (const s of F.SYMS) { if (noX && s === 'X') continue; r -= F.W[s]; if (r < 0) return s; } return 'C'; },
    // grid[col][row], 5×4; sticky: buňky 'W' z předchozího roztočení zůstanou
    roll(rng, prev) {
      const g = [];
      for (let c = 0; c < 5; c++) { const col = []; let hasX = false;
        for (let r = 0; r < 4; r++) {
          if (prev && prev[c][r] === 'W') { col.push('W'); continue; }
          const s = F.draw(rng, hasX); if (s === 'X') hasX = true; col.push(s);
        } g.push(col); }
      return g;
    },
    evaluate(g, bet) {
      const wins = []; let total = 0;
      for (const s of F.REG) {
        const cnt = [], wc = [];
        for (let c = 0; c < 5; c++) { const n = g[c].filter(x => x === s || x === 'W').length; if (!n) break; cnt.push(n); wc.push(g[c].filter(x => x === 'W').length); }
        const L = cnt.length; if (L < 3) continue;
        const ways = cnt.reduce((a, b) => a * b, 1) - wc.reduce((a, b) => a * b, 1);
        if (ways <= 0) continue;
        const amount = Math.max(1, Math.round(ways * F.PAY[s][L - 3] * bet));
        const cells = []; for (let c = 0; c < L; c++) for (let r = 0; r < 4; r++) if (g[c][r] === s || g[c][r] === 'W') cells.push([c, r]);
        total += amount; wins.push({ symbol: s, length: L, ways, amount, cells });
      }
      let sc = 0; for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) if (g[c][r] === 'X') sc++;
      return { total, wins, scatters: sc };
    },
    // celá otáčka včetně řetězce respinů
    spin(rng, bet) {
      const rolls = []; let prev = null, mult = 1, total = 0, maxSc = 0, wilds = 0;
      while (true) {
        const g = F.roll(rng, prev);
        const ev = F.evaluate(g, bet);
        const nw = g.flat().filter(x => x === 'W').length;
        const win = ev.total * mult; total += win; maxSc = Math.max(maxSc, ev.scatters);
        rolls.push({ grid: g, mult, wins: ev.wins, win, scatters: ev.scatters });
        if (nw > wilds && nw < 20) { wilds = nw; prev = g; mult++; } else break;
      }
      const fs = maxSc >= 5 ? 50 : maxSc === 4 ? 30 : maxSc === 3 ? 20 : 0;
      return { rolls, win: total, freeSpinsWon: fs };
    }
  };

  const api = { G, F, SYMBOLS, REGULAR, PAYS, WEIGHTS, CFG, setWeights, makeGrid, evaluate, spin };
  if (typeof module !== 'undefined') module.exports = api; else root.SlotEngine = api;
})(this);
