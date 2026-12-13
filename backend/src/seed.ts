import { readFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { config } from "./config.js";
import { createMysqlStore, migrate } from "./mysqlStore.js";
import { seedContent } from "./seedData.js";

// Fake demo data only. Set SEED_ADMIN_PASSWORD yourself; nothing real is stored in the repo.
const password = process.env.SEED_ADMIN_PASSWORD ?? "";
const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@novabloom.example").trim().toLowerCase();
if (password.length < 11) { console.error("Set SEED_ADMIN_PASSWORD (11+ characters)."); process.exit(1); }
const pool = mysql.createPool({ ...config.db, multipleStatements: true });
await migrate(pool, readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
const store = createMysqlStore(pool);
if (!(await store.findBy("users", "email", adminEmail))) {
  await store.create("users", { full_name: "Demo Admin", email: adminEmail, password_hash: await bcrypt.hash(password, 12), role: "admin", status: "active" });
}
await seedContent(store);
await pool.end();
