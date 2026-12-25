// Cargadores de prueba sin dependencias: ejecutan los scripts del navegador
// (qr.js, data.js) dentro de un contexto vm con stubs mínimos, y exponen un
// decodificador QR propio para validar el codificador por ida y vuelta.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const readJs = (rel) => readFileSync(join(ROOT, rel), "utf8");

// --- qr.js -> { qrMatrix, internals } ---------------------------------------
export function loadQr() {
  const win = {};
  const sandbox = {
    window: win,
    TextEncoder,
    TextDecoder,
    document: { createElement: () => ({ getContext: () => null }) },
  };
  vm.createContext(sandbox);
  vm.runInContext(readJs("js/qr.js"), sandbox, { filename: "qr.js" });
  if (typeof win.qrMatrix !== "function") throw new Error("qr.js no expuso qrMatrix");
  if (!win.__qrInternals) throw new Error("qr.js no expuso __qrInternals");
  return { qrMatrix: win.qrMatrix, internals: win.__qrInternals };
}

// --- data.js -> { CATEGORIAS, FIGURITAS } -----------------------------------
export function loadData() {
  const src = readJs("js/data.js") + "\n;({ CATEGORIAS, FIGURITAS });";
  const raw = vm.runInNewContext(src, {}, { filename: "data.js" });
  // Normaliza al realm principal (los arrays del vm tienen otro prototipo, lo
  // que rompería deepStrictEqual). Los datos son JSON plano, sin pérdida.
  return JSON.parse(JSON.stringify(raw));
}

// --- Decodificador QR (modo byte, nivel L) para validar el codificador ------
// Devuelve { text, synOk } o lanza. synOk = síndromes Reed-Solomon todos cero.
export function decodeQr(qrMatrix, internals, input) {
  const qr = qrMatrix(input);
  if (!qr) throw new Error("qrMatrix devolvió null para: " + JSON.stringify(input).slice(0, 40));
  const { size, modules, isFn, version, mask } = qr;
  const { ECL, EXP, LOG } = internals;

  const maskFn = (m, x, y) => {
    switch (m) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5: return (x * y) % 2 + (x * y) % 3 === 0;
      case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
      case 7: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
    }
    return false;
  };

  // desenmascarar
  const grid = modules.map((r) => r.slice());
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (!isFn[y][x] && maskFn(mask, x, y)) grid[y][x] = grid[y][x] ? 0 : 1;

  // leer bits en zig-zag
  const bits = [];
  let col = size - 1, up = true;
  while (col > 0) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const y = up ? size - 1 - i : i;
      for (let c = 0; c < 2; c++) {
        const x = col - c;
        if (!isFn[y][x]) bits.push(grid[y][x]);
      }
    }
    col -= 2; up = !up;
  }
  const cw = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    cw.push(b);
  }

  // des-intercalar según la especificación de bloques del nivel L
  const ecPer = ECL[version][0];
  const groups = ECL[version][1];
  const blocks = [];
  groups.forEach((g) => { for (let k = 0; k < g[0]; k++) blocks.push({ dat: [], ec: [], datLen: g[1] }); });
  const maxData = Math.max(...blocks.map((b) => b.datLen));
  let p = 0;
  for (let i = 0; i < maxData; i++) blocks.forEach((b) => { if (i < b.datLen) b.dat.push(cw[p++]); });
  for (let i = 0; i < ecPer; i++) blocks.forEach((b) => { b.ec.push(cw[p++]); });

  // síndromes: evaluar el polinomio recibido en a^(i+1) (debe ser 0)
  const gmul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
  let synOk = true;
  blocks.forEach((b) => {
    const full = b.dat.concat(b.ec);
    for (let s = 0; s < ecPer; s++) {
      let acc = 0; const xp = EXP[s]; // raíces del generador: a^0 .. a^(ec-1)
      for (let i = 0; i < full.length; i++) acc = gmul(acc, xp) ^ full[i];
      if (acc !== 0) synOk = false;
    }
  });

  // extraer la carga (modo byte)
  const dbits = [];
  blocks.forEach((b) => b.dat.forEach((by) => { for (let j = 7; j >= 0; j--) dbits.push((by >> j) & 1); }));
  let bp = 0;
  const take = (n) => { let v = 0; for (let k = 0; k < n; k++) v = (v << 1) | dbits[bp++]; return v; };
  const mode = take(4);
  if (mode !== 4) throw new Error("modo inesperado: " + mode + " (se esperaba byte=4)");
  const len = take(version <= 9 ? 8 : 16);
  const by = [];
  for (let i = 0; i < len; i++) by.push(take(8));
  const text = new TextDecoder().decode(new Uint8Array(by));
  return { text, synOk, version, mask };
}
