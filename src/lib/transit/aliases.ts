/**
 * Correções manuais de nomes. A chave é o slug do nome já normalizado
 * (ver `streetKey` em `names.ts`); o valor é o nome exibido, que também define
 * a rua em que as variações são unidas.
 * Acrescentar aqui só casos em que não há dúvida de que é a mesma via.
 */
export const STREET_ALIASES: Readonly<Record<string, string>> = {
  // Sem o tipo da via
  "bezerra-de-menezes": "Avenida Bezerra de Menezes",
  "barbosa-de-freitas": "Rua Barbosa de Freitas",
  "belos-portos": "Rua Belos Portos",
  "emilio-sa": "Rua Emílio Sá",
  "euclides-o-de-sousa": "Rua Euclides O de Sousa",
  "paulo-afonso": "Rua Paulo Afonso",
  "prof-alvaro-costa": "Rua Prof Álvaro Costa",
  "sao-joao": "Rua São João",
  "dr-pontes-neto": "Avenida Dr Pontes Neto",
  // Título presente em parte dos registros, ou tipo trocado
  "avenida-osorio-de-paiva": "Avenida Gal Osório de Paiva",
  "avenida-gal-osorio-de-paiva": "Avenida Gal Osório de Paiva",
  "avenida-silas-munguba": "Avenida Dr Silas Munguba",
  "avenida-carlos-jereissati": "Avenida Sen Carlos Jereissati",
  "avenida-costa-e-silva": "Avenida Pres Costa e Silva",
  "avenida-castelo-branco": "Avenida Pres Castelo Branco",
  "avenida-fernandes-tavora": "Avenida Sen Fernandes Távora",
  "avenida-dr-raul-barbosa": "Avenida Raul Barbosa",
  "avenida-eng-raul-barbosa": "Avenida Raul Barbosa",
  "avenida-gov-raul-barbosa": "Avenida Raul Barbosa",
  "rodovia-washington-soares": "Avenida Washington Soares",
  "avenida-br-116": "Rodovia BR 116",
  // Acentos nas vias mais conhecidas
  "avenida-francisco-sa": "Avenida Francisco Sá",
  "avenida-dede-brasil": "Avenida Dedé Brasil",
  "avenida-joao-pessoa": "Avenida João Pessoa",
};

/** Nome exibido dos terminais cuja origem vem sem acento. */
export const TERMINAL_ALIASES: Readonly<Record<string, string>> = {
  "terminal-antonio-bezerra": "Terminal Antônio Bezerra",
};
