import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/kashmir_ecowatch';
const ingestionConnectionString = process.env.INGESTION_DB_URL || connectionString;

const globalForPg = globalThis as unknown as {
  __kewApiPgPool?: Pool;
  __kewIngestionPgPool?: Pool;
};

// Cached singleton pools across Next.js server actions, Server Components, and API routes
export const pool =
  globalForPg.__kewApiPgPool ??
  (globalForPg.__kewApiPgPool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    keepAlive: true,
  }));

export const ingestionPool =
  globalForPg.__kewIngestionPgPool ??
  (globalForPg.__kewIngestionPgPool = new Pool({
    connectionString: ingestionConnectionString,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    keepAlive: true,
  }));

export function getApiDb() {
  return pool;
}

export function getIngestionDb() {
  return ingestionPool;
}

export default pool;
