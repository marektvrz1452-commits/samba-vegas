/* Herní engine automatu "Markovy franky" – stejná pravidla jsou v supabase/schema.sql */
(function (root) {
  const SYMBOLS = ['CHERRY', 'ORANGE', 'LEMON', 'COLA', 'KNIGHT', 'DIAMOND', 'WILD', 'SCATTER'];
  const REGULAR = ['CHERRY', 'ORANGE', 'LEMON', 'COLA', 'KNIGHT', 'DIAMOND'];
  // výplata = násobek sázky na kombinaci (sázka / BET_DIVISOR); [3 sloupce, 4 sloupce]
  const PAYS = { CHERRY: [2, 3], ORANGE: [2, 3], LEMON: [2, 3], COLA: [2, 3], KNIGHT: [3, 6], DIAMOND: [5, 10], WILD: [5, 10] };
  const WEIGHTS = { CHERRY: 200, ORANGE: 200, LEMON: 200, COLA: 200, KNIGHT: 80, DIAMOND: 50, WILD: 29, SCATTER: 25 }; // RTP ≈ 94 % (simulace 1 mil. otáček)
  const CFG = { cols: 4, rows: 3, BET_DIVISOR: 5, BETS: [10, 20, 50, 100, 200, 500], FS3: 10, FS4: 15, FS_PER_SCATTER: 3, FS_MAX: 100 };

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

  const api = { SYMBOLS, REGULAR, PAYS, WEIGHTS, CFG, setWeights, makeGrid, evaluate, spin };
  if (typeof module !== 'undefined') module.exports = api; else root.SlotEngine = api;
})(this);
