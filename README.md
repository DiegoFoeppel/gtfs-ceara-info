# Ônibus Fortaleza

Site não oficial de linhas, horários, paradas e ruas dos ônibus de Fortaleza (ETUFOR), em Next.js, focado em SEO e leitura no celular.

Especificação em [`.ai/SPEC.md`](.ai/SPEC.md), andamento em [`.ai/TASKS.md`](.ai/TASKS.md) e decisões em [`docs/DECISOES.md`](docs/DECISOES.md).

## Rodar

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

Ajuste a `DATABASE_URL` no `.env` (banco com o GTFS no schema `gtfs_fortaleza`). Crie as tabelas do site:

```powershell
npm run db:migrate
```

Importe os dados:

```powershell
npm run db:import
```

E rode:

```powershell
npm run dev
```

Abra `http://localhost:3100`.

## Situação
Funcionam a importação, a lista de linhas com busca, a página de cada linha e o tema claro/escuro. Faltam ruas, terminais e páginas institucionais. Os horários importados venceram em 06/06/2026.

Em desenvolvimento, `/teste` mostra o GTFS de origem sem tratamento, para comparação (temporária).
