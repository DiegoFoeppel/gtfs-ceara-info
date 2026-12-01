# CLAUDE.md

Leia `.ai/SPEC.md` antes de implementar qualquer coisa.

## Projeto
**Ônibus Fortaleza**: site não oficial de linhas e horários da ETUFOR, focado em SEO programático e leitura no celular.

## Stack
- Next.js 16 (App Router), React 19, TypeScript (`strict: true`). Projeto único, npm.
- Tailwind CSS 4 + shadcn/ui (`radix-nova`).
- PostgreSQL + Drizzle ORM (driver `pg`), schema dedicado `transit`. Zod para ambiente e entradas.
- O Next 16 mudou APIs: na dúvida, ler `node_modules/next/dist/docs/` antes de escrever.

## Regras de Arquitetura
- Server Components leem o banco direto. Não criar API REST para o que é renderizado no servidor.
- Componentes em `src/components/`; queries isoladas em `src/db/queries/` (funções puras, sem classes, sem `any`).
- ISR clássico: `export const revalidate = 86400` (número literal) em cada rota, com `generateStaticParams` nas dinâmicas. `cacheComponents` fica desligado.
- Toda rota tem `generateMetadata` (ou `metadata`) com título, descrição e canonical.
- **Não ler `searchParams` em páginas indexáveis** (torna a rota dinâmica). Abas usam `RadioTabs` (só CSS), âncoras ou rotas com `<Link>`; todo o conteúdo precisa estar no HTML.
- `"use client"` só onde há interação (busca de linhas, tema), no menor componente possível. A busca filtra no navegador uma lista que já vem completa no HTML.
- Zero mapas (Leaflet/MapLibre) na v1. Sem fontes web nem bibliotecas pesadas no cliente.
- O schema `gtfs_fortaleza` é **somente leitura**; o drizzle-kit só gerencia `transit`.
- Nome e domínio do site vêm de `src/lib/site.ts`; nunca escrevê-los soltos nas páginas.
- Variáveis de ambiente validadas com Zod em `src/lib/env.ts`.

## Fluxo de trabalho
- Antes de alterar o schema, mostrar a migration. Não aplicá-la no banco sem ok.
- Commits pequenos, com mensagem curta em português (`feat: ...`, `docs: ...`). Não fazer push sem pedido.
- Ao concluir uma etapa, atualizar `.ai/TASKS.md`. Decisões que mudam o spec vão para `docs/DECISOES.md`.
- Interface em português; código (nomes de variáveis, tabelas) em inglês. URLs em português.

## Comandos
- `npm run dev` (porta 3100), `npm run build`, `npm run lint`, `npm run typecheck`.
- `npm test` (regras puras em `src/lib/`).
- `npm run db:generate`, `npm run db:migrate`, `npm run db:import` (recria os dados do `transit`).
