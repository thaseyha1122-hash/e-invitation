import app from "./app.js";
import { closeDatabasePool, testDatabaseConnection } from "./config/database.js";
import env from "./config/env.js";
import prisma from "./config/prisma.js";

let server;

async function startServer() {
  const db = await testDatabaseConnection();
  if (db.connected) {
    console.log(
      `[database] Connected to PostgreSQL (${env.db.host}:${env.db.port}/${env.db.name}, ssl=${env.db.ssl}).`
    );
  } else {
    console.error(
      `[database] Initial PostgreSQL connection failed (${env.db.host}:${env.db.port}/${env.db.name}): ${db.error}`
    );
  }

  server = app.listen(env.port, () => {
    console.log(`[server] Evora Invite API (${env.nodeEnv}) listening on http://localhost:${env.port}`);
  });
}

async function shutdown(signal) {
  console.log(`[server] Received ${signal}. Shutting down Evora Invite API...`);
  if (server) {
    server.close(async () => {
      await closeDatabasePool();
      await prisma.$disconnect();
      process.exit(0);
    });
  } else {
    await closeDatabasePool();
    await prisma.$disconnect();
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
