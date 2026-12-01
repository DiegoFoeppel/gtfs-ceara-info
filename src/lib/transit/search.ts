/** Busca de linhas por número, nome, origem ou destino. Roda no navegador. */

export type SearchableRoute = {
  code: string;
  name: string;
  originName: string;
  destinationName: string;
};

/** Minúsculas sem acentos, com pontuação virando espaço. */
function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Cada palavra digitada precisa ser o começo de alguma palavra do texto. */
function matchesAll(text: string, words: string[]): boolean {
  const padded = ` ${text}`;
  return words.every((word) => padded.includes(` ${word}`));
}

/**
 * Palavras em qualquer ordem. Resultados por relevância: número exato, trecho
 * igual no nome, palavras no nome e, por fim, origem e destino.
 */
export function searchRoutes<T extends SearchableRoute>(routes: T[], query: string): T[] {
  const phrase = normalize(query);
  const words = phrase.split(" ").filter(Boolean);
  if (words.length === 0) return routes;
  const asNumber = /^d+$/.test(phrase) ? Number(phrase) : null;

  return routes
    .map((route) => {
      // O número também sem zeros à esquerda: "42" acha a "042".
      const title = normalize(`${route.code} ${Number(route.code)} ${route.name}`);
      const all = `${title} ${normalize(`${route.originName} ${route.destinationName}`)}`;
      if (!matchesAll(all, words)) return null;
      let rank = 3;
      if (asNumber !== null && Number(route.code) === asNumber) rank = 0;
      else if (` ${title}`.includes(` ${phrase}`)) rank = 1;
      else if (matchesAll(title, words)) rank = 2;
      return { route, rank };
    })
    .filter((match) => match !== null)
    // A ordenação é estável: dentro do mesmo nível, vale a ordem por número.
    .sort((a, b) => a.rank - b.rank)
    .map((match) => match.route);
}

const pad = (value: number) => String(value).padStart(3, "0");

/** Faixas de cem em cem: 001–099, 100–199... A lista já vem ordenada. */
export function groupByRange<T extends { code: string }>(items: T[]) {
  const groups = new Map<number, T[]>();
  for (const item of items) {
    const hundred = Math.floor(Number(item.code) / 100);
    groups.set(hundred, [...(groups.get(hundred) ?? []), item]);
  }
  return [...groups].map(([hundred, routes]) => {
    const start = Math.max(hundred * 100, 1);
    return { id: `faixa-${pad(start)}`, label: `${pad(start)}–${pad(hundred * 100 + 99)}`, routes };
  });
}
