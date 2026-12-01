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

Ajuste a `DATABASE_URL` no `.env` e então:

```powershell
npm run dev
```

Abra `http://localhost:3100`.

## Situação
Base do projeto: ainda sem páginas de conteúdo e sem importação dos dados.
