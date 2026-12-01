import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";
import { env } from "@/lib/env";

// O build gera centenas de páginas em vários processos, cada um com seu pool.
// Poucas conexões por processo evitam estourar o limite do PostgreSQL.
const globalForDb = globalThis as typeof globalThis & { pool?: Pool };
const pool = globalForDb.pool ?? new Pool({ connectionString: env.DATABASE_URL, max: 3 });
// Em desenvolvimento, o recarregamento do módulo reaproveita o mesmo pool.
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
