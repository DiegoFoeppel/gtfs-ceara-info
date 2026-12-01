/** Identidade do site em um só lugar, para trocar de nome ou domínio sem caçar textos. */
export const site = {
  name: "Ônibus Fortaleza",
  description:
    "Linhas, horários, paradas e ruas atendidas pelos ônibus de Fortaleza.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100",
  disclaimer:
    "Site independente, sem vínculo com a ETUFOR ou a Prefeitura de Fortaleza. Fonte dos dados: GTFS da ETUFOR.",
} as const;
