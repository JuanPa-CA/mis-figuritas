import { test } from "node:test";
import assert from "node:assert/strict";
import { loadData } from "./helpers.mjs";

const { CATEGORIAS, FIGURITAS } = loadData();
const isHex = (c) => /^#[0-9a-fA-F]{6}$/.test(c);
const catIds = new Set(CATEGORIAS.map((c) => c.id));

test("CATEGORIAS: estructura y unicidad", () => {
  assert.ok(CATEGORIAS.length > 1, "debe haber categorías");
  assert.equal(CATEGORIAS[0].id, "todas", "la primera categoría es 'todas'");
  const ids = CATEGORIAS.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length, "ids de categoría únicos");
  for (const c of CATEGORIAS) {
    assert.ok(c.id && typeof c.id === "string", "id de categoría válido");
    assert.ok(c.nombre && typeof c.nombre === "string", "nombre de categoría válido");
    assert.ok(isHex(c.color), `color hex válido en categoría ${c.id}: ${c.color}`);
  }
});

test("FIGURITAS: campos obligatorios presentes", () => {
  assert.ok(FIGURITAS.length > 0, "debe haber figuritas");
  for (const f of FIGURITAS) {
    assert.ok(f.id && typeof f.id === "string" && !/\s/.test(f.id), `id sin espacios: ${f.id}`);
    assert.ok(f.nombre && typeof f.nombre === "string", `nombre presente: ${f.id}`);
    assert.ok(f.categoria && typeof f.categoria === "string", `categoria presente: ${f.id}`);
    assert.ok(typeof f.desc === "string", `desc es texto: ${f.id}`);
  }
});

test("FIGURITAS: ids únicos", () => {
  const ids = FIGURITAS.map((f) => f.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dup, [], `ids duplicados: ${dup.join(", ")}`);
});

test("FIGURITAS: cada categoria existe en CATEGORIAS", () => {
  for (const f of FIGURITAS) {
    assert.ok(catIds.has(f.categoria), `categoria desconocida '${f.categoria}' en ${f.id}`);
    assert.notEqual(f.categoria, "todas", `ninguna figura usa la categoría 'todas' (${f.id})`);
  }
});

test("FIGURITAS: color es hex cuando está presente", () => {
  for (const f of FIGURITAS) {
    if (f.color != null) assert.ok(isHex(f.color), `color hex inválido en ${f.id}: ${f.color}`);
  }
});

test("FIGURITAS: ruta de imagen plausible cuando está presente", () => {
  for (const f of FIGURITAS) {
    if (f.img != null && f.img !== "") {
      assert.equal(typeof f.img, "string");
      assert.ok(/\.(png|jpe?g|webp|gif|svg|avif)$/i.test(f.img), `extensión de imagen válida en ${f.id}: ${f.img}`);
    }
  }
});

test("cada categoría (salvo 'todas') tiene al menos una figura", () => {
  const used = new Set(FIGURITAS.map((f) => f.categoria));
  const vacias = CATEGORIAS.filter((c) => c.id !== "todas" && !used.has(c.id)).map((c) => c.id);
  assert.deepEqual(vacias, [], `categorías sin figuras: ${vacias.join(", ")}`);
});
