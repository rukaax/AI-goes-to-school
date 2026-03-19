import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

let pool: Pool;

if (!globalThis.pgPool) {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  globalThis.pgPool = pool;
} else {
  pool = globalThis.pgPool;
}

export async function query(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } finally {
    client.release();
  }
}
