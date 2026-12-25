import { test } from "node:test";
import assert from "node:assert/strict";
import { loadQr, decodeQr } from "./helpers.mjs";

const { qrMatrix, internals } = loadQr();

const SAMPLES = [
  "A",
  "HELLO WORLD",
  "https://juanpa-ca.github.io/mis-figuritas/",
  "https://juanpa-ca.github.io/mis-figuritas/#share=eyJjIjpbXSwiZiI6WyJtYyJdfQ==",
  "Café ñandú ★ 日本語テスト",
  "0123456789".repeat(10),
  "x".repeat(300),
  "x".repeat(858), // justo en el límite de la versión 20 (nivel L)
];

test("ida y vuelta: cada cadena se decodifica idéntica", () => {
  for (const s of SAMPLES) {
    const got = decodeQr(qrMatrix, internals, s);
    assert.equal(got.text, s, `texto decodificado distinto para muestra (len ${s.length})`);
  }
});

test("corrección de errores válida: síndromes Reed-Solomon en cero", () => {
  for (const s of SAMPLES) {
    const got = decodeQr(qrMatrix, internals, s);
    assert.equal(got.synOk, true, `síndromes RS no nulos (EC inválida) para len ${s.length}`);
  }
});

test("estructura de la matriz: tamaño y módulos binarios", () => {
  const qr = qrMatrix("TEST");
  assert.equal(qr.size, 17 + 4 * qr.version, "tamaño = 17 + 4*version");
  assert.equal(qr.modules.length, qr.size);
  // Un módulo es un bit: la zona de datos usa booleanos y la info de formato
  // usa 0/1 numérico; ambos representan oscuro/claro.
  const isBit = (m) => m === true || m === false || m === 0 || m === 1;
  for (const row of qr.modules) {
    assert.equal(row.length, qr.size, "fila cuadrada");
    for (const m of row) assert.ok(isBit(m), "módulo es un bit (oscuro/claro)");
  }
  // patrón localizador superior-izquierdo: anillo 7x7 con centro 3x3
  assert.ok(qr.modules[0][0], "esquina del localizador oscura");
  assert.ok(qr.modules[6][6], "borde del localizador oscuro");
  assert.ok(!qr.modules[1][1], "zona blanca interior del anillo");
});

test("la versión crece con la longitud de los datos", () => {
  const vShort = qrMatrix("hi").version;
  const vMid = qrMatrix("x".repeat(100)).version;
  const vLong = qrMatrix("x".repeat(500)).version;
  assert.ok(vShort <= vMid && vMid <= vLong, "versión monótona creciente");
  assert.ok(vShort >= 1 && vLong <= 20, "versión dentro de 1..20");
});

test("límite de capacidad: 858 bytes cabe, 860 no", () => {
  assert.notEqual(qrMatrix("x".repeat(858)), null, "858 debe caber (v20-L)");
  assert.equal(qrMatrix("x".repeat(860)), null, "860 excede la capacidad -> null");
});

test("entradas excesivas devuelven null en vez de lanzar", () => {
  assert.equal(qrMatrix("x".repeat(5000)), null);
  assert.equal(qrMatrix("x".repeat(2000)), null);
});

test("cadena vacía produce un QR decodificable a vacío", () => {
  const qr = qrMatrix("");
  assert.notEqual(qr, null, "la cadena vacía debe producir una matriz");
  const got = decodeQr(qrMatrix, internals, "");
  assert.equal(got.text, "");
});

test("la máscara elegida está en el rango 0..7", () => {
  for (const s of ["a", "abc", "x".repeat(50)]) {
    const qr = qrMatrix(s);
    assert.ok(qr.mask >= 0 && qr.mask <= 7, "máscara válida");
  }
});
