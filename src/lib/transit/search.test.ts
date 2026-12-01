import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupByRange, searchRoutes } from "./search";

const route = (code: string, name: string, originName = "", destinationName = "") => ({
  code,
  name,
  originName,
  destinationName,
});

const routes = [
  route("004", "Messejana/Cambeba/Papicu/TJ"),
  route("042", "Antônio Bezerra/Francisco Sá/Papicu"),
  route("075", "Campus do Pici/Unifor", "Terminal Antônio Bezerra"),
  route("421", "Circular Exemplo"),
];
const codes = (query: string) => searchRoutes(routes, query).map((r) => r.code);

describe("busca de linhas", () => {
  it("devolve tudo sem texto", () => {
    assert.equal(searchRoutes(routes, "  ").length, routes.length);
  });

  it("acha pelo nome, sem acento e em qualquer ordem", () => {
    assert.deepEqual(codes("francisco sa"), ["042"]);
    assert.deepEqual(codes("PAPICU antonio"), ["042"]);
    assert.deepEqual(codes("bezerra/francisco"), ["042"]);
  });

  it("casa pelo começo das palavras, não pelo meio", () => {
    assert.deepEqual(codes("ezerra"), []);
    assert.deepEqual(codes("franc"), ["042"]);
  });

  it("põe o número exato primeiro", () => {
    assert.deepEqual(codes("42"), ["042", "421"]);
    assert.deepEqual(codes("4").slice(0, 1), ["004"]);
  });

  it("ordena o nome antes de origem e destino", () => {
    assert.deepEqual(codes("antonio bezerra"), ["042", "075"]);
  });

  it("fica vazia quando nada combina", () => {
    assert.deepEqual(codes("xyz"), []);
  });
});

describe("faixas", () => {
  it("agrupa de cem em cem", () => {
    assert.deepEqual(
      groupByRange(routes).map((g) => [g.label, g.routes.length]),
      [["001–099", 3], ["400–499", 1]],
    );
  });
});
