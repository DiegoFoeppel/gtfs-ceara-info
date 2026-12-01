# SPEC — Ônibus Fortaleza (linhas e horários da ETUFOR)

## 1. Objetivo
Consultar linhas, horários, paradas e ruas atendidas pelos ônibus de Fortaleza em páginas de texto, rápidas no celular e encontráveis no Google. Monetização futura com AdSense.

O site é **independente**: nome neutro (`src/lib/site.ts`) e aviso de "sem vínculo com a ETUFOR" em todas as páginas. A ETUFOR aparece só como fonte dos dados.

## 2. Anti-Escopo (NÃO fazer na v1)
- Sem login/autenticação.
- Sem mapa interativo.
- Sem GPS ou previsão em tempo real.
- Sem ARCE ou Metrofor (o schema guarda a agência para entrarem depois).
- Sem horários por parada intermediária: só a saída do ponto onde cada viagem começa.

## 3. Fonte de Dados
PostgreSQL local, banco `gtfs`, schema `gtfs_fortaleza` (somente leitura): 326 linhas, 5.475 paradas, 59.583 viagens, ~2 milhões de `stop_times`.

Limitações verificadas em 01/12/2026:
- `trip_headsign` e `direction_id` vazios em todas as viagens.
- Não há tabela de ruas nem marcação de terminais.
- Calendário válido de **06/03/2026 a 06/06/2026**, portanto vencido.
- Cerca de 16% dos `stop_times` sem horário; o do ponto inicial existe em todas as viagens.
- Uma linha sem viagens; nem toda linha opera sábado ou domingo.

## 4. Derivação para o schema `transit`
O script `scripts/import-gtfs.ts` (`npm run db:import`; idempotente, em uma transação) lê a origem e recria as tabelas do site (`src/db/schema.ts`). Os apelidos de ruas e terminais ficam em `src/lib/transit/aliases.ts`.

| Dado | Regra |
| --- | --- |
| Linha | Só linhas com viagens. `code` = `route_short_name` com zeros até 3 dígitos |
| Slug da linha | `{code}-{nome sem acento}`, ex.: `042-antonio-bezerra-francisco-sa-papicu` |
| Sentido | Sufixo do `shape_id`: `-I` = ida, `-V` = volta |
| Origem e destino | Primeira e última parada do itinerário principal |
| Itinerário principal | Sequência de paradas mais frequente do sentido (14 sentidos têm variações) |
| Horários | Primeira parada de cada viagem e o horário nela, sem repetidos. Em 14 sentidos as viagens começam em pontos diferentes (a ida da linha 51 sai de quatro terminais) |
| Tipo de dia | `service_id`: `U` = dias úteis, `S` = sábado, `D` = domingo |
| Feriados | `calendar_dates` → data e quadro que vale nela |
| Rua | Texto antes da vírgula em `stop_name`, sem espaços repetidos e sem códigos entre parênteses. Nome vazio é ignorado. Variações do mesmo nome são unidas por uma tabela de apelidos no script. **Parada de terminal não gera rua** (`street_id` nulo), para não duplicar a página do terminal |
| Terminal | Paradas com `TERMINAL` no nome, agrupadas por terminal. Revisar a lista gerada (ex.: Washington Soares) |
| Linhas da rua / terminal | Todas as viagens, não só o itinerário principal |

Nomes são exibidos com capitalização normal; acentos só onde a origem ou a tabela de apelidos os tiver.

## 5. Rotas
| Rota | Conteúdo |
| --- | --- |
| `/` | Busca (por número ou nome) e a lista completa de linhas logo na abertura. Terminais e ruas com mais linhas entram junto com essas páginas, assim como a busca por rua |
| `/linhas` | Todas as linhas em uma página, agrupadas por faixa de número: código, nome, origem/destino. Busca por nome ou número (sem acento, palavras em qualquer ordem) que filtra a lista no navegador. Mesmo conteúdo da `/`, com canonical apontando para ela |
| `/linha/[slug]` | Ver 5.1 |
| `/rua/[slug]` | Linhas que **param** na via, com link para cada uma |
| `/terminal/[slug]` | Linhas que saem ou passam no terminal |
| `/sobre`, `/privacidade`, `/termos` | Institucionais; `/sobre` inclui um canal de contato |
| `/sitemap.xml`, `/robots.txt` | Gerados do banco (`sitemap.ts`, `robots.ts`) |

### 5.1 Página da linha
- `<h1>` com número e nome.
- Resumo gerado do banco: quantidade de paradas, primeira e última saída, terminais atendidos.
- Horários por sentido para **Dias úteis, Sábado e Domingo**, em **grade**. Sentido e dia são escolhidos em abas feitas só com CSS: tudo fica no HTML. Abre na ida e no primeiro dia com operação; dia sem operação mostra "não opera".
- Dentro de cada sentido, **um quadro por ponto de saída**, com o nome dele. O ponto é o terminal da parada ou, fora de terminais, o nome da parada; paradas do mesmo ponto são unidas sem repetir horários.
- Horários após a meia-noite aparecem como `00:15`, marcados como do dia seguinte.
- Itinerário: lista ordenada de paradas, com a rua linkando para `/rua/[slug]` e paradas de terminal para `/terminal/[slug]`.
- Linhas relacionadas (mesmos terminais), para links internos.
- Slug com código válido e nome antigo redireciona (permanente) para o slug atual.

### 5.2 Tema
Claro, escuro ou sistema (padrão), escolhido no topo de todas as páginas. A escolha fica no navegador e é aplicada antes do primeiro desenho.

## 6. SEO
- ISR com `revalidate = 86400`.
- Título, descrição e canonical por página; breadcrumbs visíveis.
- JSON-LD: `BreadcrumbList` em todas; tipos de transporte do schema.org só quando os dados sustentarem.
- Ruas atendidas por uma única linha ficam com `noindex` e fora do sitemap, para evitar páginas rasas.

## 7. Atualidade dos dados
- Toda página com horários mostra a vigência (`agencies.valid_from` / `valid_until`) e, se vencida, um aviso.
- Não estender o calendário nem carregar o GTFS de abril sozinho (ele não tem dias úteis).

## 8. Antes de publicar (bloqueia o lançamento)
1. Atualizar os horários (nova fonte ou GTFS vigente).
2. Definir hospedagem do app e do PostgreSQL (o build precisa acessar o banco).
3. Definir domínio (`NEXT_PUBLIC_SITE_URL`) e canal de contato.
4. Revisar nomes de ruas e terminais gerados.
