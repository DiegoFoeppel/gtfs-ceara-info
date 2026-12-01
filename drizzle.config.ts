import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Nunca gerenciar os schemas GTFS de origem.
  schemaFilter: ["transit"],
  // Controle próprio: outro projeto no mesmo banco usaria a tabela padrão
  // (`drizzle.__drizzle_migrations`) e um poderia pular migrations do outro.
  migrations: { schema: "drizzle", table: "__transit_migrations" },
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
