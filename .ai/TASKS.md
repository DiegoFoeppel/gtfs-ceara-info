# TASKS

## v1
- [x] Documentação base (SPEC, CLAUDE.md, decisões)
- [x] Base Next.js + Tailwind + shadcn/ui + Drizzle
- [x] Schema `transit` e migration inicial
- [x] Migration aplicada no banco `gtfs`
- [x] Script de importação (`gtfs_fortaleza` → `transit`)
- [ ] Queries em `src/db/queries/`
- [ ] Página da linha e diretório `/linhas`
- [ ] Páginas de rua e terminal
- [ ] Home com busca
- [ ] Institucionais, sitemap, robots e JSON-LD
- [ ] Verificação: build, celular e PageSpeed

## Como foi testado
- Regras de nomes e horários: `npm test`.
- Importação: rodada duas vezes com o mesmo resultado; os horários do `transit` batem com os da origem (nada faltando nem sobrando).

## Antes de publicar
- [ ] Dados vigentes
- [ ] Hospedagem, domínio e contato

## Ideias para depois (fora da v1)
- [ ] Índices `/ruas` e `/terminais`
- [ ] ARCE (metropolitano) e Metrofor
- [ ] Tema escuro seguindo o sistema, sem JavaScript
