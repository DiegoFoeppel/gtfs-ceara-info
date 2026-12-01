/** Regras de nomes derivadas do GTFS. Ver `.ai/SPEC.md`, seção 4. */
import { STREET_ALIASES, TERMINAL_ALIASES } from "./aliases";

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const MINOR_WORDS = new Set(["de", "da", "do", "das", "dos"]);
const UPPERCASE_WORDS = new Set(["br", "ce", "s/n"]);
const ROMAN_NUMERAL = /^[ivx]{2,}$/;

export function titleCase(value: string): string {
  const words = value
    .toLocaleLowerCase("pt-BR")
    .split(/\s+/)
    .filter(Boolean);

  return words
    .map((word, index) => {
      if (word === "sn" || word === "s/n") return "S/N";
      if (index > 0 && MINOR_WORDS.has(word)) return word;
      // "e" é conjunção no meio do nome, mas letra de rua em "Rua E".
      if (word === "e" && index > 1 && index < words.length - 1) return word;
      return word
        .split(/([/-])/)
        .map((part) =>
          UPPERCASE_WORDS.has(part) || ROMAN_NUMERAL.test(part)
            ? part.toLocaleUpperCase("pt-BR")
            : part.charAt(0).toLocaleUpperCase("pt-BR") + part.slice(1),
        )
        .join("");
    })
    .join(" ");
}

/** Grafias de um mesmo título, reduzidas a uma só para unir as variações. */
const TITLES: Readonly<Record<string, string>> = {
  professor: "prof", pro: "prof", "prof.": "prof",
  doutor: "dr", dor: "dr", "dr.": "dr",
  presidente: "pres", prs: "pres",
  desembargador: "des", desem: "des", "des.": "des",
  engenheiro: "eng",
  senador: "sen",
  governador: "gov", "gov.": "gov",
  coronel: "cel",
  padre: "pe", pde: "pe",
  capitão: "cap", capitao: "cap",
  tenente: "ten",
  vereador: "ver",
  sargento: "sgt", sarg: "sgt",
  monsenhor: "mons", mon: "mons",
  cônego: "con", conego: "con",
  visconde: "vis",
  almirante: "alm", "alm.": "alm",
  jornalista: "jorn",
  deputado: "dep",
  ministro: "min", minis: "min",
  historiador: "his",
  general: "gal", gen: "gal", "gel.": "gal",
  major: "maj",
};

const STREET_TYPES = new Set(["rua", "avenida", "av", "av.", "alameda"]);

function beforeComma(stopName: string): string {
  return (stopName.split(",")[0] ?? "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export type NamedPlace = { slug: string; name: string };

/** Terminal da parada, se o nome indicar um. */
export function terminalFromStopName(stopName: string): NamedPlace | null {
  const match = /\bterminal\b.*$/i.exec(beforeComma(stopName));
  if (!match) return null;
  const name = titleCase(match[0]);
  const slug = slugify(name);
  return { slug, name: TERMINAL_ALIASES[slug] ?? name };
}

/**
 * Rua da parada. Paradas de terminal não geram rua. `name` é a grafia desta
 * parada; quem importa escolhe a mais frequente entre as de mesmo `slug`.
 */
export function streetFromStopName(
  stopName: string,
): (NamedPlace & { fromAlias: boolean }) | null {
  if (terminalFromStopName(stopName)) return null;

  const words = beforeComma(stopName)
    .toLocaleLowerCase("pt-BR")
    .split(" ")
    .filter(Boolean);
  // "AVENIDA AV. B", "RUA RUA BOM JESUS"
  while (words.length > 1 && STREET_TYPES.has(words[0]) && STREET_TYPES.has(words[1]) && words[1] !== "alameda") {
    words.splice(1, 1);
  }
  // Só o tipo da via não identifica rua nenhuma.
  if (words.length === 0) return null;
  if (words.length === 1 && STREET_TYPES.has(words[0])) return null;

  const normalized = words.map((word, i) => (i < words.length - 1 ? (TITLES[word] ?? word) : word));
  const key = slugify(normalized.join(" "));
  if (!key) return null;

  const alias = STREET_ALIASES[key];
  if (alias) return { slug: slugify(alias), name: alias, fromAlias: true };

  return { slug: key, name: titleCase(words.join(" ")), fromAlias: false };
}

/** Nome da parada para exibição: `Avenida Francisco Sá, 5036`. */
export function stopDisplayName(stopName: string): string {
  const [first = "", ...rest] = stopName.split(",");
  return [first, ...rest]
    .map((part) => titleCase(part))
    .filter(Boolean)
    .join(", ");
}

export function routeCode(shortName: string): string {
  return shortName.trim().padStart(3, "0");
}

export function routeSlug(code: string, name: string): string {
  return `${code}-${slugify(name)}`;
}
