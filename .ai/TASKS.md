# TASKS

## v1
- [x] Documentação base (SPEC, CLAUDE.md, decisões)
- [x] Base Next.js + Tailwind + shadcn/ui + Drizzle
- [x] Schema `transit` e migration inicial
- [x] Migration aplicada no banco `gtfs`
- [x] Script de importação (`gtfs_fortaleza` → `transit`)
- [x] Queries de linhas em `src/db/queries/`
- [x] Página da linha e diretório `/linhas`
- [ ] Páginas de rua e terminal, com os links no itinerário
- [ ] Home: listas de terminais e ruas (junto com essas páginas)
- [ ] Institucionais, sitemap, robots e JSON-LD
- [ ] Verificação: build, celular e PageSpeed
- [ ] Remover a página temporária `/teste` e `src/db/queries/gtfs-source.ts`

## Ajustes
- [x] Tema claro, escuro e do sistema
- [x] Busca de linhas por nome ou número
- [x] Lista de linhas na página inicial
- [x] Horários em grade, com abas de sentido e de dia

## Como foi testado
- Regras de nomes e horários: `npm test`.
- Importação: rodada duas vezes com o mesmo resultado; os horários do `transit` batem com os da origem (nada faltando nem sobrando).
- Páginas: conferência no navegador em largura de celular (`/linhas`, linhas 042 e 051); build de produção com as 325 linhas; em produção, redirecionamento de slug antigo, 404 e `/teste` bloqueado.
- Ajustes: no navegador, tema (inclusive ao recarregar), busca, home e abas das linhas 042 e 051, em largura de celular; build de produção.

## Antes de publicar
- [ ] Dados vigentes
- [ ] Hospedagem, domínio e contato

## Ideias para depois (fora da v1)
- [ ] Índices `/ruas` e `/terminais`
- [ ] ARCE (metropolitano) e Metrofor
- [ ] Aviso de feriado na página da linha (a tabela `holidays` já é importada)
- [ ] Reduzir o HTML da home e de `/linhas` (~390 kB, ~30 kB comprimido)
