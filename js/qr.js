/* ============================================================
   Generador de códigos QR (modo byte, nivel L, versiones 1–20)
   Implementación propia y offline — sin dependencias externas.
   Expone: window.qrMatrix(text) -> {size, modules} | null
           window.qrToCanvas(text, canvas, scale) -> boolean
   ============================================================ */
(function () {
  "use strict";

  // --- Campo de Galois GF(256) ---
  var EXP = new Array(512), LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function gmul(a, b) { return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; }
  function rsGenPoly(deg) {
    var poly = [1];
    for (var i = 0; i < deg; i++) {
      var np = new Array(poly.length + 1).fill(0);
      for (var j = 0; j < poly.length; j++) { np[j] ^= gmul(poly[j], EXP[i]); np[j + 1] ^= poly[j]; }
      poly = np;
    }
    return poly;
  }
  function rsEncode(data, ecLen) {
    // rsGenPoly entrega los coeficientes de menor a mayor grado; la división
    // sintética de abajo necesita el coeficiente líder (monómico, =1) primero.
    var gen = rsGenPoly(ecLen).reverse();
    var res = data.concat(new Array(ecLen).fill(0));
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (coef !== 0) for (var j = 0; j < gen.length; j++) res[i + j] ^= gmul(gen[j], coef);
    }
    return res.slice(data.length);
  }

  // --- Tablas (nivel de corrección L) ---
  // version -> [ecCodewordsPerBlock, [[numBlocks, dataCwPerBlock], ...]]
  var ECL = {
    1: [7, [[1, 19]]], 2: [10, [[1, 34]]], 3: [15, [[1, 55]]], 4: [20, [[1, 80]]],
    5: [26, [[1, 108]]], 6: [18, [[2, 68]]], 7: [20, [[2, 78]]], 8: [24, [[2, 97]]],
    9: [30, [[2, 116]]], 10: [18, [[2, 68], [2, 69]]], 11: [20, [[4, 81]]],
    12: [24, [[2, 92], [2, 93]]], 13: [26, [[4, 107]]], 14: [30, [[3, 115], [1, 116]]],
    15: [22, [[5, 87], [1, 88]]], 16: [24, [[5, 98], [1, 99]]], 17: [28, [[1, 107], [5, 108]]],
    18: [30, [[5, 120], [1, 121]]], 19: [28, [[3, 113], [4, 114]]], 20: [28, [[3, 107], [5, 108]]],
  };
  var ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38],
    8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50], 11: [6, 30, 54], 12: [6, 32, 58],
    13: [6, 34, 62], 14: [6, 26, 46, 66], 15: [6, 26, 48, 70], 16: [6, 26, 50, 74],
    17: [6, 30, 54, 78], 18: [6, 30, 56, 82], 19: [6, 30, 58, 86], 20: [6, 34, 62, 90],
  };
  function totalDataCW(v) { var s = 0; ECL[v][1].forEach(function (g) { s += g[0] * g[1]; }); return s; }

  function utf8Bytes(str) {
    if (typeof TextEncoder === "function") return Array.from(new TextEncoder().encode(str));
    var out = [], s = unescape(encodeURIComponent(str));
    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i) & 0xff);
    return out;
  }
  function getBit(x, i) { return (x >>> i) & 1; }

  function makeQr(text) {
    var bytes = utf8Bytes(text);
    // Elige la versión más pequeña que quepa
    var version = -1, cci = 8;
    for (var v = 1; v <= 20; v++) {
      cci = v <= 9 ? 8 : 16;
      if (4 + cci + 8 * bytes.length <= totalDataCW(v) * 8) { version = v; break; }
    }
    if (version < 0) return null;

    var size = version * 4 + 17;

    // --- Bits de datos ---
    var bb = [];
    function append(val, len) { for (var i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1); }
    append(0x4, 4);                 // modo byte
    append(bytes.length, cci);      // longitud
    for (var i = 0; i < bytes.length; i++) append(bytes[i], 8);
    var capBits = totalDataCW(version) * 8;
    append(0, Math.min(4, capBits - bb.length)); // terminador
    while (bb.length % 8 !== 0) bb.push(0);
    var pad = 0xEC;
    while (bb.length < capBits) { append(pad, 8); pad = pad === 0xEC ? 0x11 : 0xEC; }
    var dataCW = [];
    for (var b = 0; b < bb.length; b += 8) { var val = 0; for (var k = 0; k < 8; k++) val = (val << 1) | bb[b + k]; dataCW.push(val); }

    // --- Bloques + Reed-Solomon + intercalado ---
    var ecLen = ECL[version][0], groups = ECL[version][1];
    var blocks = [], idx = 0;
    groups.forEach(function (g) {
      for (var n = 0; n < g[0]; n++) {
        var dat = dataCW.slice(idx, idx + g[1]); idx += g[1];
        blocks.push({ dat: dat, ec: rsEncode(dat, ecLen) });
      }
    });
    var codewords = [];
    var maxData = Math.max.apply(null, blocks.map(function (x) { return x.dat.length; }));
    for (var c = 0; c < maxData; c++) for (var bl = 0; bl < blocks.length; bl++) if (c < blocks[bl].dat.length) codewords.push(blocks[bl].dat[c]);
    for (var e = 0; e < ecLen; e++) for (var bl2 = 0; bl2 < blocks.length; bl2++) codewords.push(blocks[bl2].ec[e]);

    // --- Matriz ---
    var modules = [], isFn = [];
    for (var r = 0; r < size; r++) { modules.push(new Array(size).fill(false)); isFn.push(new Array(size).fill(false)); }
    function setFn(x, y, dark) { modules[y][x] = dark; isFn[y][x] = true; }

    function finder(x, y) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var xx = x + dx, yy = y + dy, dist = Math.max(Math.abs(dx), Math.abs(dy));
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, dist !== 2 && dist !== 4);
      }
    }
    function alignPat(x, y) {
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setFn(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    // Temporización
    for (var t = 0; t < size; t++) { setFn(6, t, t % 2 === 0); setFn(t, 6, t % 2 === 0); }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    // Alineación
    var al = ALIGN[version], na = al.length;
    for (var ai = 0; ai < na; ai++) for (var aj = 0; aj < na; aj++) {
      if ((ai === 0 && aj === 0) || (ai === 0 && aj === na - 1) || (ai === na - 1 && aj === 0)) continue;
      alignPat(al[ai], al[aj]);
    }

    function drawFormat(mask) {
      var data = (1 << 3) | mask; // nivel L = 01
      var rem = data;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((data << 10) | rem) ^ 0x5412;
      for (var j = 0; j <= 5; j++) setFn(8, j, getBit(bits, j));
      setFn(8, 7, getBit(bits, 6));
      setFn(8, 8, getBit(bits, 7));
      setFn(7, 8, getBit(bits, 8));
      for (var k = 9; k < 15; k++) setFn(14 - k, 8, getBit(bits, k));
      for (var m = 0; m < 8; m++) setFn(size - 1 - m, 8, getBit(bits, m));
      for (var p = 8; p < 15; p++) setFn(8, size - 15 + p, getBit(bits, p));
      setFn(8, size - 8, 1); // módulo oscuro
    }
    function drawVersion() {
      if (version < 7) return;
      var rem = version;
      for (var i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      var bits = (version << 12) | rem;
      for (var j = 0; j < 18; j++) {
        var bit = getBit(bits, j), a = size - 11 + j % 3, c = Math.floor(j / 3);
        setFn(a, c, bit); setFn(c, a, bit);
      }
    }
    drawFormat(0); drawVersion();

    // Datos (zigzag)
    (function () {
      var i = 0;
      for (var right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (var vert = 0; vert < size; vert++) {
          for (var j = 0; j < 2; j++) {
            var x = right - j;
            var upward = ((right + 1) & 2) === 0;
            var y = upward ? size - 1 - vert : vert;
            if (!isFn[y][x] && i < codewords.length * 8) {
              modules[y][x] = getBit(codewords[i >> 3], 7 - (i & 7)) === 1;
              i++;
            }
          }
        }
      }
    })();

    function maskFn(mask, x, y) {
      switch (mask) {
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
    }
    function applyMask(mask) {
      for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
        if (!isFn[y][x] && maskFn(mask, x, y)) modules[y][x] = !modules[y][x];
      }
    }
    function penalty() {
      var p = 0, x, y, run, color;
      for (y = 0; y < size; y++) { run = 0; color = false; for (x = 0; x < size; x++) { if (modules[y][x] === color) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { color = modules[y][x]; run = 1; } } }
      for (x = 0; x < size; x++) { run = 0; color = false; for (y = 0; y < size; y++) { if (modules[y][x] === color) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { color = modules[y][x]; run = 1; } } }
      for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var cc = modules[y][x]; if (cc === modules[y][x + 1] && cc === modules[y + 1][x] && cc === modules[y + 1][x + 1]) p += 3; }
      for (y = 0; y < size; y++) { var bits = 0; for (x = 0; x < size; x++) { bits = ((bits << 1) & 0x7FF) | (modules[y][x] ? 1 : 0); if (x >= 10 && (bits === 0x05D || bits === 0x5D0)) p += 40; } }
      for (x = 0; x < size; x++) { var bb2 = 0; for (y = 0; y < size; y++) { bb2 = ((bb2 << 1) & 0x7FF) | (modules[y][x] ? 1 : 0); if (y >= 10 && (bb2 === 0x05D || bb2 === 0x5D0)) p += 40; } }
      var dark = 0; for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (modules[y][x]) dark++;
      var percent = dark / (size * size) * 100;
      p += Math.floor(Math.abs(percent - 50) / 5) * 10;
      return p;
    }

    var best = -1, bestPen = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      applyMask(mask); drawFormat(mask);
      var pen = penalty();
      if (pen < bestPen) { bestPen = pen; best = mask; }
      applyMask(mask); // revertir
    }
    applyMask(best); drawFormat(best);

    return { size: size, modules: modules, version: version, mask: best, isFn: isFn, ecLen: ecLen };
  }
  // Exportado solo para pruebas internas:
  window.__qrInternals = { ECL: ECL, rsEncode: rsEncode, gmul: gmul, EXP: EXP, LOG: LOG };

  window.qrMatrix = function (text) {
    try { return makeQr(String(text)); } catch (e) { return null; }
  };
  window.qrToCanvas = function (text, canvas, scale) {
    var qr = window.qrMatrix(text);
    if (!qr || !canvas) return false;
    scale = scale || 6;
    var quiet = 4, dim = (qr.size + quiet * 2) * scale;
    canvas.width = dim; canvas.height = dim;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = "#0a0a0a";
    for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) {
      if (qr.modules[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
    }
    return true;
  };
})();
