import pg from "pg";
import env from "./env.js";

const { Pool } = pg;

export function buildPgConfig(dbEnv = env.db) {
  if (process.env.DATABASE_URL) {
    const requiresSsl = dbEnv.ssl || /sslmode=require/i.test(process.env.DATABASE_URL);
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: requiresSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };
  }

  return {
    host: dbEnv.host,
    port: dbEnv.port,
    database: dbEnv.name,
    user: dbEnv.user,
    password: dbEnv.password,
    ssl: dbEnv.ssl ? { rejectUnauthorized: false } : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  };
}

const pool = new Pool(buildPgConfig());

pool.on("error", (error) => {
  console.error("[database] Unexpected PostgreSQL pool error:", error.message);
});

export async function testDatabaseConnection() {
  try {
    await pool.query("SELECT 1");
    return { connected: true };
  } catch (error) {
    console.error("[database] PostgreSQL connection failed:", error.message);
    return { connected: false, error: error.message };
  }
}

export async function closeDatabasePool() {
  try {
    await pool.end();
  } catch (error) {
    console.error("[database] Error closing PostgreSQL pool:", error.message);
  }
}

export default pool;
