import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  routeCode,
  routeSlug,
  slugify,
  stopDisplayName,
  streetFromStopName,
  terminalFromStopName,
  titleCase,
} from "./names";

describe("linhas", () => {
  it("completa o número e monta o slug", () => {
    assert.equal(routeCode("42"), "042");
    assert.equal(routeCode("1043"), "1043");
    assert.equal(
      routeSlug("042", "Antônio Bezerra/Francisco Sá/Papicu"),
      "042-antonio-bezerra-francisco-sa-papicu",
    );
  });

  it("gera slug sem acentos nem símbolos", () => {
    assert.equal(slugify("  Cj Ceará / 1º de Março "), "cj-ceara-1o-de-marco");
  });
});

describe("capitalização", () => {
  it("mantém preposições em minúscula e letras de rua em maiúscula", () => {
    assert.equal(titleCase("AVENIDA DA UNIVERSIDADE"), "Avenida da Universidade");
    assert.equal(titleCase("AVENIDA PRESIDENTE COSTA E SILVA"), "Avenida Presidente Costa e Silva");
    assert.equal(titleCase("RUA E"), "Rua E");
    assert.equal(titleCase("AVENIDA E CJ CEARA"), "Avenida E Cj Ceara");
    assert.equal(titleCase("RUA XXV CIDADE OESTE"), "Rua XXV Cidade Oeste");
    assert.equal(titleCase("RODOVIA BR 116"), "Rodovia BR 116");
  });

  it("formata o nome da parada com o número", () => {
    assert.equal(stopDisplayName("PRAÇA TERMINAL PAPICU, SN"), "Praça Terminal Papicu, S/N");
    assert.equal(stopDisplayName("TERMINAL WASHINGTON SOARES, "), "Terminal Washington Soares");
  });
});

describe("terminais", () => {
  it("agrupa grafias do mesmo terminal", () => {
    const a = terminalFromStopName("PRAÇA TERMINAL PAPICU, SN");
    const b = terminalFromStopName("RUA TERMINAL PAPICU, SN");
    assert.deepEqual(a, { slug: "terminal-papicu", name: "Terminal Papicu" });
    assert.deepEqual(a, b);
  });

  it("ignora paradas comuns", () => {
    assert.equal(terminalFromStopName("RUA PAULO AFONSO, 10"), null);
  });
});

describe("ruas", () => {
  const slugOf = (name: string) => streetFromStopName(name)?.slug ?? null;

  it("remove número, código entre parênteses e espaços", () => {
    assert.equal(slugOf("RUA CAP VASCONCELOS    (D46), 231"), "rua-cap-vasconcelos");
  });

  it("une grafias de títulos", () => {
    assert.equal(slugOf("RUA PRO ÁLVARO COSTA, 1"), slugOf("RUA PROF ALVARO COSTA, 9"));
    assert.equal(slugOf("AVENIDA PRS CASTELO BRANCO, 1"), slugOf("AVENIDA CASTELO BRANCO, 2"));
  });

  it("aplica apelidos e tipo repetido", () => {
    assert.equal(slugOf("BEZERRA DE MENEZES, 100"), "avenida-bezerra-de-menezes");
    assert.equal(slugOf("AVENIDA AV. DEDÉ BRASIL, 5"), "avenida-dede-brasil");
    assert.equal(slugOf("RUA RUA BOM JESUS, 5"), "rua-bom-jesus");
  });

  it("não cria rua para nome vazio, só o tipo ou terminal", () => {
    assert.equal(slugOf(", 100"), null);
    assert.equal(slugOf("RUA, 100"), null);
    assert.equal(slugOf("PRAÇA TERMINAL SIQUEIRA, SN"), null);
  });
});
