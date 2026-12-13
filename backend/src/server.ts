import { readFileSync } from "node:fs";
import mysql from "mysql2/promise";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { createMailer } from "./mailer.js";
import { createMysqlStore, migrate } from "./mysqlStore.js";
import { dbUploads } from "./uploads.js";

if (config.jwtSecret.length < 32) {
  console.error("JWT_SECRET must be set to at least 32 characters (see .env.example).");
  process.exit(1);
}
const pool = mysql.createPool({ ...config.db, waitForConnections: true, connectionLimit: 10, multipleStatements: true });
await migrate(pool, readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const server = createApp(createMysqlStore(pool), createMailer(), config.uploadStorage === "db" ? { uploads: dbUploads(pool) } : {}).listen(config.port, () => console.warn(`NovaBloom API on :${config.port}`));

// Finish in-flight requests, then close the pool, so a restart or deploy never drops a request.
const shutdown = (signal: string) => {
  console.warn(`${signal} received, shutting down`);
  server.close(() => void pool.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (reason) => console.error("Unhandled rejection:", reason));
