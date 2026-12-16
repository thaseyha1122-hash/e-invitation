import pg from "pg";
import env from "./env.js";

const { Pool } = pg;

export function buildPgConfig(dbEnv = env.db) {
  return {
    host: dbEnv.host,
    port: dbEnv.port,
    database: dbEnv.name,
    user: dbEnv.user,
    password: dbEnv.password,
    ssl: dbEnv.ssl ? { rejectUnauthorized: true } : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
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
